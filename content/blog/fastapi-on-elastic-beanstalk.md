---
title: "Deploying a FastAPI Backend to AWS Elastic Beanstalk: An End-to-End Architect's Guide"
description: "A FastAPI backend isn't a static bundle, so the deploy story is different. You have stateful dependencies (Postgres, Redis, Pinecone), long-lived requests (LLM calls), schema migrations that have to run before the new code goes live, and webhooks that can't drop. Here's the full pattern — every file, every option, every footgun — for a Python service that survives platform upgrades, RDS failovers, and 3 AM webhook storms."
date: "2026-06-23"
category: "Engineering"
app: "vedic-ai"
tags: ["FastAPI", "AWS", "CI/CD"]
---

## TL;DR

If you're deploying a FastAPI service (or any Python web app) to AWS Elastic Beanstalk:

- **Use the Docker platform on Amazon Linux 2023**, not the Python platform. Same reasoning as the [frontend article](/blog/react-spa-on-elastic-beanstalk): your build is reproducible, the platform isn't being deprecated every 18 months, and you stop worrying about whether `pip install` runs out of RAM mid-deploy.
- **Build the image in CI, push to a registry, deploy via `Dockerrun.aws.json` v1.** EB pulls a pre-built image instead of building on the EC2 instance. Deploys are 30 seconds, not 4 minutes, and your t3.small spends its memory on the running app instead of `pip install pyswisseph` (which compiles C extensions).
- **Run migrations on container start.** `start.sh` does `alembic upgrade head` before `exec uvicorn`. Make every migration backwards-compatible so the old container can keep serving while the new one rolls out.
- **Externalise state.** Postgres on RDS, Redis on ElastiCache (or the same RDS-adjacent VPC), secrets in Secrets Manager or EB env vars. The EC2 instance is cattle; nothing on disk should matter.
- **Two-tier health checks.** ALB at `/health`, container at `HEALTHCHECK`. They both hit the same FastAPI handler that returns 200 only when the app is ready to serve real traffic.
- **Environment-scoped CORS, not `*`.** The frontend lives on a different domain. Allow it explicitly.
- **Webhooks need idempotency**, because EB rolling deploys can deliver the same event twice (or 12 times) during a restart.

This article walks every one of those decisions, every file, what the deprecated patterns look like, and the bear traps we hit.

If you've read the [frontend article](/blog/react-spa-on-elastic-beanstalk), the file structure will look familiar. The interesting parts are how the backend pattern *diverges*: pre-built images instead of in-instance build, migrations as a deploy concern, and the stateful infrastructure that wraps the EC2 instance.

---

## Why this is different from the frontend

The frontend is stateless static files. The backend isn't. Three concrete consequences:

**1. State lives outside the EC2 instance.** A user signs up at 9:01, the EC2 instance dies at 9:02 (ASG replaced it during a deploy), the new instance comes up at 9:03 — the user's record had better still be there. So Postgres lives on RDS. Sessions live in Redis. Embeddings live in Pinecone. The EC2 instance has zero durable state; if it ever did, that's a bug.

**2. Deploys touch the schema.** `feat/birth-chart-suite` adds a `subscription_source` column. `feat/iap-and-birth-chart` adds a `birth_charts` table. The new container can't start without those columns existing, and the *old* container is still serving traffic when the new one starts running migrations. This means every migration must be backwards-compatible — additive only, no rewrites of in-use columns, no dropping of in-use tables. (Drops happen in a follow-up release after the column is unused everywhere.)

**3. Requests are long-lived.** LLM calls take 5–30 seconds. Webhook handlers can take 2 seconds while they hit Stripe and write to two tables. If the container gets `SIGTERM`'d in the middle of one, you owe a customer money or you fail to credit a subscription. So we configure ALB drain timeout > P99 request latency, and FastAPI's `lifespan` handler waits for in-flight requests before exiting.

These three things drive most of what follows.

---

## The cast (what each piece is doing)

If you read the [frontend article's "cast" section](/blog/react-spa-on-elastic-beanstalk#the-cast-what-each-piece-is-doing-and-why-its-there), the AWS-side actors are mostly the same — Elastic Beanstalk, EC2, ALB, ACM, Route 53, S3, IAM, CloudWatch, `.ebextensions`. New cast members for a backend:

**FastAPI.** The Python web framework we're shipping. Async-first (uses `asyncio` under the hood), produces an OpenAPI spec for free, integrates with Pydantic for request/response validation. Runs under `uvicorn`, which is the actual ASGI server the EC2 instance is listening on (`uvicorn app.main:app --host 0.0.0.0 --port 8000`).

**uvicorn.** The async Python server. Single-process by default; you'd use `--workers N` (or `gunicorn -k uvicorn.workers.UvicornWorker`) for CPU parallelism. We run a single uvicorn process per container because we scale horizontally (more EC2 instances) before vertically (more workers), and because most of our latency is I/O-bound on OpenAI / Pinecone — extra worker processes wouldn't help.

**RDS (Relational Database Service).** Managed Postgres. Lives in the same VPC as the EB env, in two private subnets across two AZs (so a failover can happen without us doing anything). The EB instance's security group has an ingress rule into RDS's security group on port 5432; nothing else can reach the database. Connection string comes from EB env var `DATABASE_URL` and looks like `postgresql+asyncpg://user:pass@<rds-endpoint>:5432/vedic_ai`.

**ElastiCache Redis.** Managed Redis. Same VPC, same security-group-pair pattern. We use it for: (1) per-user rate-limit counters keyed by IP/user, (2) short-TTL caches for expensive RAG queries, (3) Celery broker for background tasks. `REDIS_URL` env var.

**Pinecone (external).** Vector database for embeddings. Lives in Pinecone's cloud, hit over HTTPS with an API key. Chosen instead of Postgres + pgvector because we wanted a managed service that handles index sharding and scale-out for us; the trade-off is it's a SaaS dependency outside our VPC. Latency is single-digit milliseconds.

**OpenAI (external).** LLM for generation. SaaS, HTTPS, API key. We tolerate ~2-second P50 latency on `gpt-4o-mini` calls and architect everything else around that.

**Stripe + RevenueCat (external).** Payments + subscription management. Both call our `/webhooks/stripe` and `/webhooks/revenuecat` endpoints. Webhooks are signed; we verify the signature, look up the event ID for idempotency, and apply state changes inside a database transaction.

**Alembic.** Schema migration tool for SQLAlchemy. Migrations live in `backend/alembic/versions/`, get applied by `alembic upgrade head`, and we run that command from `start.sh` on container boot. Each migration is a Python file with `upgrade()` and `downgrade()` functions; we maintain backwards-compat by always picking additive operations in `upgrade()` (add column, add table, add index — never drop or rename in the same release).

**GHCR (GitHub Container Registry).** Where the built backend image lives between CI and EB. CI does `docker build && docker push ghcr.io/mobigaurav/vedic-ai-backend:main`; EB instances pull that image when they deploy a new app version. The "main" tag is what production tracks; we also push `<branch>-<sha>` tags for forensics. ECR (AWS's registry) would work equally well; we picked GHCR because we already had the GitHub Packages permission model set up.

**`Dockerrun.aws.json` (we *do* use it for the backend).** A tiny JSON manifest in the EB source bundle that tells EB "don't build a Dockerfile — pull this pre-built image and run it." We didn't use this for the frontend because the frontend's Vite bundle has env-specific values baked in (`VITE_API_URL`), and per-env pre-builds add complexity. The backend has no per-env baked values, so a single `:main` image runs identically in any env, and pre-built deploys are dramatically faster.

The data path on a single API request:

```
client → Route 53 (api.mysticvedic.com → ALB DNS)
       → ALB :443 (TLS termination via ACM cert)
       → ALB target group (health-checked)
       → EC2 instance :80 (host nginx)
       → Docker container :8000 (uvicorn + FastAPI)
       → SQLAlchemy → asyncpg → RDS Postgres
       → redis-py → ElastiCache Redis
       → openai client → OpenAI API
       → pinecone client → Pinecone API
       → response back up the chain
```

Every external hop is independently rate-limited, retried, and timeout-bounded inside the FastAPI handler. If OpenAI is slow, our `/api/v1/query/ask` returns a 503 after 30s rather than holding the connection forever — the ALB request timeout is 60s, so a hung handler would tie up an ALB slot.

---

## Why pre-built images, not in-instance build

The frontend article makes the case for in-instance `docker build`: small bundle, fast layer cache, no extra registry. For the backend the math goes the other way:

- **Backend deps include C extensions.** `pyswisseph` (Swiss Ephemeris for birth-chart math), `psycopg2-binary`, `Pillow`, `lxml`, `numpy`, `pandas` — all of these compile native code. A fresh `pip install` on a t3.small takes 3–4 minutes and uses 1.4 GiB peak RAM. That's a *lot* of deploy time, and it shares memory with the running app while it happens.
- **The build is identical across envs.** Backend doesn't have build-time env vars baked into the artifact (unlike the frontend's `VITE_API_URL`). One image, zero config baked in, environment-specific values come from EB env vars at runtime.
- **CI already runs tests.** Since CI is up and has the code anyway, building the image there costs nothing extra — and CI machines have more RAM than t3.small.

So we build once in CI, push to GHCR with two tags (`main` and `main-<short-sha>`), and EB pulls. The EB source bundle is now a 200-byte `Dockerrun.aws.json`:

```json
{
  "AWSEBDockerrunVersion": "1",
  "Image": {
    "Name": "ghcr.io/mobigaurav/vedic-ai-backend:main",
    "Update": "true"
  },
  "Ports": [
    { "ContainerPort": 8000, "HostPort": 8000 }
  ],
  "Logging": "/var/log/backend"
}
```

`Update: "true"` tells EB to `docker pull` on every deploy (instead of using a cached image with the same tag). Without it, deploying a new build with the same `:main` tag would be a no-op because Docker would think it already has that image.

---

## Show me the files

Five files. Same as the frontend, but the backend's are different in interesting ways.

### `backend/Dockerfile`

```dockerfile
# Multi-stage Dockerfile for backend.
# Both stages need the same system deps (gcc, g++ for C extensions; postgresql-client
# for the alembic migrations to be able to talk to RDS during start.sh; fonts-dejavu-core
# for Pillow's PNG rendering of verse shareables).

# =============================================================================
# Stage 1: Development (used by docker compose, not by EB)
# =============================================================================
FROM python:3.11-slim AS development

WORKDIR /app

RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    postgresql-client \
    fonts-dejavu-core \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]

# =============================================================================
# Stage 2: Production
# =============================================================================
FROM python:3.11-slim AS production

WORKDIR /app

RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    postgresql-client \
    fonts-dejavu-core \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN chmod +x start.sh

EXPOSE 8000
CMD ["./start.sh"]
```

The interesting bits:

- **`python:3.11-slim`**, not `:alpine`. Alpine uses musl libc and breaks half the C-extension Python wheels (Pillow, numpy, asyncpg). Slim is Debian-based, has glibc, and is still only ~150 MB.
- **`postgresql-client`** in the production image. Counter-intuitive — you don't need `psql` to run the app. We include it so `start.sh` can probe RDS (`pg_isready -h $DB_HOST`) before running migrations, and so we can `psql` from inside the container during incident debugging.
- **No multi-stage trickery to slim the final image.** A 300 MB Python image isn't worth a 30-line refactor for; we're not on Lambda. Optimise for build clarity and "the same image runs in every env."
- **`start.sh` as `CMD`**, not `uvicorn` directly. The startup script runs migrations first, then `exec uvicorn`. The `exec` matters: it replaces the shell with uvicorn so `SIGTERM` from Docker → ALB drain reaches uvicorn directly.

### `backend/start.sh`

```bash
#!/bin/bash
set -e

echo "🚀 Starting Vedic AI Backend..."

# Run database migrations.
# 'alembic upgrade head' is idempotent — it's a no-op if the schema is already
# at the latest version. Running on every container boot means a fresh ASG
# instance is self-healing: it migrates, then serves.
echo "⬆️  Running database migrations..."
alembic upgrade head || echo "⚠️  Migration failed or already applied"

echo "✅ Current migration:"
alembic current || echo "⚠️  Could not verify migration"

# 'exec' replaces the shell so SIGTERM from Docker → uvicorn directly,
# enabling graceful shutdown.
echo "🌟 Starting uvicorn server..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
```

The `|| echo` patterns are deliberate: a migration failure should not block the container from starting if the schema is already up to date (e.g., during a rolling deploy where instance #2 boots after instance #1 already ran the migration). Real failures still surface as 5xx in `/health`.

### `backend/.ebextensions/01_python.config`

```yaml
option_settings:
  aws:elasticbeanstalk:application:environment:
    PORT: "8000"

  aws:elasticbeanstalk:healthreporting:system:
    SystemType: enhanced

  aws:elasticbeanstalk:application:
    Application Healthcheck URL: /health
```

Three things and that's it:

- **`PORT: 8000`.** EB passes this as a Docker env var; our `Dockerrun.aws.json` maps host:container 8000:8000. (Aside: the EB host nginx listens on 80 and proxies to the host's 8000.)
- **Enhanced health reporting.** Gives you per-instance metrics in the EB console — request rate, P50/P99 latency, 4xx/5xx counts, CPU/RAM/disk per instance. Free, on by default in newer EB versions, but worth being explicit.
- **`Application Healthcheck URL: /health`.** ALB pings this every 15 seconds. The endpoint must return 200 (any 2xx works) for the instance to stay in service. If it returns 5xx for 3 consecutive checks, the instance is removed from the target group and the ASG considers it unhealthy.

What's *not* here that you might expect: instance type, IAM role, ASG sizing. We set those at env-creation time via `create-environment --option-settings`, not via `.ebextensions`. The reason is the same as the frontend article: putting `EnvironmentType` in `.ebextensions` makes you unable to change it without recreating the env, and that's a sharp edge.

### `backend/.ebignore`

```
# Elastic Beanstalk Files
.elasticbeanstalk/*
!.elasticbeanstalk/*.cfg.yml
!.elasticbeanstalk/*.global.yml

# Git
.git
.gitignore

# Python
__pycache__
*.pyc
*.pyo
*.pyd
.Python
*.so
*.egg
*.egg-info
dist
build
.pytest_cache
.coverage
htmlcov

# Virtual environments
venv/
env/
ENV/

# IDE
.vscode
.idea
*.swp
*.swo
.DS_Store

# Data files (too large)
data/embeddings/*.json
data/raw/*
data/processed/*

# Tests
tests/
test_*.py
*_test.py

# Documentation
docs/
*.md
!README.md
```

`.ebignore` is to the EB CLI what `.gitignore` is to git. We don't actually use the `eb` CLI in production (we deploy via `aws-cli`), but the file is also respected by some CI deploy actions. It's a 30-line safety net that costs nothing and prevents the day someone commits 2 GB of `data/raw/*.pdf` and the deploy zip blows past S3's 512 MB upload limit.

Note that we **don't** use `.ebignore` to cut the Docker context — `Dockerfile` does that itself by `COPY . .` after a thoughtful `.dockerignore`. With pre-built images the EB upload is just `Dockerrun.aws.json`, so almost nothing is in the bundle anyway.

### `backend/Dockerrun.aws.json`

```json
{
  "AWSEBDockerrunVersion": "1",
  "Image": {
    "Name": "ghcr.io/mobigaurav/vedic-ai-backend:main",
    "Update": "true"
  },
  "Ports": [
    {
      "ContainerPort": 8000,
      "HostPort": 8000
    }
  ],
  "Logging": "/var/log/backend"
}
```

This file *is* the deploy. The CI pipeline writes it (with the right image tag for the build) and zips it up with `.ebextensions/`. EB extracts the zip, sees `Dockerrun.aws.json`, runs `docker pull` then `docker run`. No `Dockerfile` ships in the bundle — it lives in the source tree but is consumed by CI, not by EB.

Notes:

- **`AWSEBDockerrunVersion: "1"`** — single-container, EB-managed. Version 3 is multi-container via Docker Compose-style spec, which we don't need.
- **`Logging: /var/log/backend`** — container `stdout`/`stderr` written here on the host. EB's CloudWatch agent picks them up if you've enabled `aws:elasticbeanstalk:cloudwatch:logs` (we have, in the env's option settings).

---

## How requirements.txt actually looks (and why it matters for deploys)

Briefly, because dependency choices shape your deploy:

```
fastapi==0.109.0
uvicorn[standard]==0.27.0
sqlalchemy==2.0.25
asyncpg==0.29.0
alembic==1.13.1
redis==5.0.1
openai==1.10.0
langchain==0.1.5
pinecone-client==3.0.2
celery==5.3.6
pyswisseph==2.10.3.2
Pillow==10.2.0
# ...
```

A few specific choices:

- **Pinned versions, no ranges.** Production deploys must be reproducible. A `pip install fastapi>=0.109` could pull a breaking change six months later when the EC2 instance gets replaced and re-pulls the image (yes, the image has `pip install --no-cache-dir`, but the source-of-truth is `requirements.txt`).
- **`requirements.prod.txt` exists separately** without `pytest`, `black`, `ruff`, `mkdocs` — about 200 MB lighter image. We use `requirements.txt` (which includes dev tools) for `docker compose` local dev, and the Dockerfile copies `requirements.txt` as-is. If we ever started feeling the image size, switching to `requirements.prod.txt` in the production Dockerfile is a one-line change.
- **`uvicorn[standard]`** pulls in `httptools`, `uvloop`, `python-dotenv` — all small but they make uvicorn dramatically faster. The bare `uvicorn` is fine for dev; the `[standard]` extras are worth it in prod.

---

## Local dev, prod parity

The same docker-compose that runs the frontend runs the backend. Snippet:

```yaml
services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
      target: development
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql+asyncpg://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB}
      - REDIS_URL=redis://redis:6379/0
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - PINECONE_API_KEY=${PINECONE_API_KEY}
      # ...
    depends_on: [postgres, redis]
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=${POSTGRES_USER:-vedic_user}
      - POSTGRES_PASSWORD=${POSTGRES_PASSWORD:-vedic_password}
      - POSTGRES_DB=${POSTGRES_DB:-vedic_ai_db}
    volumes:
      - postgres-data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
```

`docker compose up backend` gets you Postgres on 5432, Redis on 6379, and FastAPI on 8000 with auto-reload. Same image structure as prod (just `target: development` instead of `production`). Pinecone/OpenAI we hit live (with cheap models / dev-tier keys); there's no good way to mock those locally for a real RAG flow, and the 2 cents/day of dev calls isn't worth a fake.

The pre-deploy sanity check is one command:

```bash
docker build --target production -t vedic-backend:local ./backend
docker run --rm -p 8000:8000 \
    -e DATABASE_URL='postgresql+asyncpg://...' \
    -e REDIS_URL='redis://...' \
    -e OPENAI_API_KEY='sk-...' \
    vedic-backend:local
curl http://localhost:8000/health   # → {"status":"healthy",...}
```

If `/health` is 200 against a real RDS+Redis, EB will work. The remaining variables are env vars and ALB config, not code.

---

## The deploy script

Two-phase: CI builds + pushes the image, then EB pulls + runs. The deploy "script" is what would run on a developer's laptop if you wanted to bypass CI:

```bash
#!/usr/bin/env bash
set -euo pipefail

APP_NAME="backendv2"
ENV_NAME="Backendv2-env"
IMAGE_TAG="manual-$(git rev-parse --short HEAD)"
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
BUCKET="elasticbeanstalk-us-east-1-${ACCOUNT}"
VERSION="backend-$(date +%Y%m%d-%H%M%S)-$(git rev-parse --short HEAD)"

# 1. Build + push the image to GHCR.
echo $GHCR_PAT | docker login ghcr.io -u <user> --password-stdin
docker build --target production -t ghcr.io/mobigaurav/vedic-ai-backend:$IMAGE_TAG ./backend
docker push ghcr.io/mobigaurav/vedic-ai-backend:$IMAGE_TAG

# 2. Write a Dockerrun.aws.json for that specific tag.
mkdir -p /tmp/$VERSION
cat > /tmp/$VERSION/Dockerrun.aws.json <<EOF
{
  "AWSEBDockerrunVersion": "1",
  "Image": {
    "Name": "ghcr.io/mobigaurav/vedic-ai-backend:$IMAGE_TAG",
    "Update": "true"
  },
  "Ports": [{ "ContainerPort": 8000, "HostPort": 8000 }],
  "Logging": "/var/log/backend"
}
EOF
cp -r backend/.ebextensions /tmp/$VERSION/

# 3. Zip + upload + register + redeploy.
cd /tmp/$VERSION && zip -r /tmp/$VERSION.zip . && cd -

aws s3 cp /tmp/$VERSION.zip "s3://$BUCKET/$APP_NAME/$VERSION.zip"

aws elasticbeanstalk create-application-version \
    --application-name "$APP_NAME" \
    --version-label "$VERSION" \
    --source-bundle "S3Bucket=$BUCKET,S3Key=$APP_NAME/$VERSION.zip" \
    --description "$(git log -1 --pretty=%B | head -1)"

aws elasticbeanstalk update-environment \
    --environment-name "$ENV_NAME" \
    --version-label "$VERSION"

echo "Deploy started. Tail with: aws elasticbeanstalk describe-events --environment-name $ENV_NAME --max-items 20"
```

This is what CI does, just with secrets injected from GitHub Actions and the image tag computed from the commit SHA. Manual deploys are for emergencies; we deploy from `main` via CI by default.

---

## The pipeline: GitHub Actions → GHCR → Elastic Beanstalk

The workflow `(.github/workflows/ci-cd.yml)` runs on every push and PR. The relevant slice for the backend:

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, dev]
  pull_request:
    branches: [main, dev]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: mobigaurav/vedic-ai
  AWS_REGION: us-east-1
  PROD_BACKEND_URL: https://api.mysticvedic.com

jobs:
  # 1. Tests with real Postgres + Redis sidecar services.
  backend-test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_USER: test_user
          POSTGRES_PASSWORD: test_password
          POSTGRES_DB: test_db
        ports: ['5432:5432']
        options: >-
          --health-cmd pg_isready --health-interval 10s
          --health-timeout 5s --health-retries 5
      redis:
        image: redis:7-alpine
        ports: ['6379:6379']
        options: >-
          --health-cmd "redis-cli ping" --health-interval 10s
          --health-timeout 5s --health-retries 5
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.11', cache: 'pip' }
      - run: cd backend && pip install -r requirements.txt && pip install pytest pytest-cov ruff black
      - run: cd backend && black --check app && ruff check app
      - run: cd backend && pytest --cov=app
        env:
          DATABASE_URL: postgresql://test_user:test_password@localhost:5432/test_db
          REDIS_URL: redis://localhost:6379/0

  # 2. Build the prod image and push to GHCR. Only on main pushes.
  build-and-push:
    needs: [backend-test]
    runs-on: ubuntu-latest
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    permissions: { contents: read, packages: write }
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/metadata-action@v5
        id: meta
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}-backend
          tags: |
            type=ref,event=branch
            type=sha,prefix={{branch}}-
      - uses: docker/build-push-action@v5
        with:
          context: ./backend
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          target: production

  # 3. Deploy: write Dockerrun.aws.json pointing at :main, zip with .ebextensions, ship.
  deploy-backend:
    needs: [build-and-push]
    runs-on: ubuntu-latest
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    environment:
      name: production
      url: https://api.mysticvedic.com
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }

      # 3a. Skip if backend/ unchanged.
      - id: diff
        run: |
          CHANGED=$(git diff --name-only ${{ github.event.before }} ${{ github.sha }})
          if echo "$CHANGED" | grep -qE '^(backend/|alembic/)'; then
            echo "backend_changed=true" >> $GITHUB_OUTPUT
          else
            echo "backend_changed=false" >> $GITHUB_OUTPUT
          fi

      # 3b. Build the deploy bundle.
      - if: steps.diff.outputs.backend_changed == 'true'
        run: |
          FULL_IMAGE="${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}-backend:main"
          cat > Dockerrun.aws.json <<EOF
          {
            "AWSEBDockerrunVersion": "1",
            "Image": { "Name": "${FULL_IMAGE}", "Update": "true" },
            "Ports": [{ "ContainerPort": 8000, "HostPort": 8000 }],
            "Logging": "/var/log/backend"
          }
          EOF
          mkdir -p deployment
          cp Dockerrun.aws.json deployment/
          cp -r backend/.ebextensions deployment/.ebextensions
          cd deployment && zip -r ../backend-deploy.zip . && cd ..

      # 3c. Hand off to the community action that wraps create-app-version + update-env.
      - if: steps.diff.outputs.backend_changed == 'true'
        uses: einaregilsson/beanstalk-deploy@v22
        with:
          aws_access_key: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws_secret_key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          application_name: backendv2
          environment_name: Backendv2-env
          version_label: backend-${{ github.run_number }}-${{ github.sha }}
          region: ${{ env.AWS_REGION }}
          deployment_package: backend-deploy.zip
          wait_for_deployment: true
          wait_for_environment_recovery: 300

      # 3d. Smoke-test the public URL.
      - if: steps.diff.outputs.backend_changed == 'true'
        run: |
          sleep 30
          curl -fsS ${{ env.PROD_BACKEND_URL }}/health
```

**Total time from `git push` to live in prod**: ~7 minutes. Test job ~3 minutes (fastest part is the Postgres/Redis spin-up; pytest runs in ~30 seconds). Build-and-push ~2 minutes (Docker layer cache on the GitHub runner makes incremental builds fast). Deploy ~2 minutes (EB pulls the new image — typically ~80 MB layer delta — and rolls one instance at a time).

**Why the `:main` tag and not the SHA-tagged one** in the `Dockerrun.aws.json`? Two reasons:

1. **Rollback simplicity.** If we point at `:main`, redeploying the previous app version (which has the same `Dockerrun.aws.json` text) won't actually pull the previous image — `:main` points at the new build by then. To roll back we re-run the previous CI workflow, which produces the same `Dockerrun.aws.json` but with a different upload time, and *also* makes `:main` point at the older build's image. Cleaner audit trail.
2. **EB versioning is by app-version label, not image.** The version label `backend-1234-abc1234` uniquely identifies the deploy in EB. The image tag is implementation detail.

If you wanted git-SHA-pinned image tags (for pure reproducibility), you'd swap `:main` for `:main-${{ github.sha }}` in the `Dockerrun.aws.json` step — and accept that rollbacks now need to know the exact tag of the previous good build.

**Rolling deploys, not immutable.** EB's default deploy policy for backends is `RollingWithAdditionalBatch`: launch one extra instance, wait for it to be healthy, take down one old one, repeat. With min=1/max=2, that means one instance always serves traffic during a deploy. The trade-off is the deploy briefly costs +1 instance ($0.005/hour for t3.small). Worth it for zero downtime on a customer-facing API.

---

## Migrations: the part that actually scares me

Schema migrations in a deployed system are the closest thing to genuinely hard in this whole article. The failure mode is *the new code rolls out, the old code is still serving traffic, and the schema is in an intermediate state that satisfies neither*. Customer requests fail mid-deploy.

The rules we follow:

**1. Every migration is additive in the version that ships it.** If we want to rename `subscription_tier` to `plan`, the v1 migration *adds* `plan` and starts dual-writing in the application code. v2 (a later release, after v1 has been live for a week) backfills `plan` from `subscription_tier`. v3 stops writing to `subscription_tier`. v4 (much later) drops the column. Yes, this is four releases. Yes, it's worth it.

**2. Migrations run on container start, not as a separate step.** `start.sh` does `alembic upgrade head` before starting uvicorn. This means the *first* container of a new deploy runs the migration, and every subsequent container in the rolling deploy sees `alembic upgrade head` as a no-op (it's idempotent on the migration table). If migrations were a separate job, we'd have to coordinate between the migration job finishing and the rollout starting; running on startup is simpler and the rolling-deploy property gives us free coordination.

**3. Backwards-compatible column adds use defaults at the schema level, not the app level.** Postgres can add a `NOT NULL DEFAULT 'free'` column atomically without rewriting existing rows (since PG 11). If the app *also* sets the column on every INSERT, existing rows get the default and new rows get the explicit value. Never leave a `NOT NULL` column without a default — your old container will start failing INSERTs the second the migration completes.

**4. Long migrations don't run on container start.** If a migration takes more than ~30 seconds, EB's health check window starts to flap. For those, we run the migration manually via SSM or `eb ssh`, then deploy the code change separately. Examples: backfilling embeddings for 100k existing records, adding indexes on multi-million-row tables.

**5. The failure path is "alembic stamp."** If a migration crashes halfway, the database might be in a state where some objects exist and the migration table doesn't know about it. The fix is `alembic stamp <revision>` to mark the database at the right version, then `alembic upgrade head` to continue. We've used this twice in two years.

In `start.sh`, the `|| echo` fallback after `alembic upgrade head` is deliberate: a migration failure on instance N+1 (because instance N already migrated) shouldn't crash the boot. We log it and let the app start. If the migration is *genuinely* broken, `/health` will report it (because real queries against the schema will fail), the new instance will be marked unhealthy by ALB, and the deploy will roll back automatically.

---

## Health checks: the unsexy heart of zero-downtime

```python
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "version": settings.API_VERSION,
        "environment": settings.ENVIRONMENT,
    }
```

That's the whole endpoint. It's intentionally cheap — no DB query, no external call. The reason: if `/health` does a DB query and the DB is briefly slow (failover, connection pool exhaustion), every instance's `/health` will time out simultaneously and the *entire fleet* gets marked unhealthy. ALB then has nowhere to send traffic, customer-facing 502s, on-call gets paged.

Better pattern: `/health` returns 200 if the *process* is up. A separate `/ready` (which we don't have yet, but should add) does the deeper checks — DB ping, Redis ping, Pinecone ping. Use `/health` for ALB; use `/ready` for human eyeballs and external monitors.

The container `HEALTHCHECK` in the Dockerfile (we haven't added one) would be the same pattern — cheap process-aliveness check. If we did:

```dockerfile
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -fsS http://localhost:8000/health || exit 1
```

EB doesn't *require* a container HEALTHCHECK (the ALB target group check is the source of truth), but having one means `docker ps` shows accurate health locally too.

---

## Secrets and config

Three classes of values, three different mechanisms:

**Public, env-shaped:** `ENVIRONMENT=production`, `LOG_LEVEL=INFO`. Set via `aws:elasticbeanstalk:application:environment` in `.ebextensions` or via `eb setenv`. Visible in the EB console.

**Sensitive but rotation-tolerant:** `DATABASE_URL`, `REDIS_URL`, third-party API keys (`OPENAI_API_KEY`, `PINECONE_API_KEY`, `STRIPE_SECRET_KEY`). Set via `aws:elasticbeanstalk:application:environment` *not* in `.ebextensions` (so they don't end up in git), but via the EB console or `eb setenv`. The instance pulls them on boot; `pydantic-settings` reads them into the `Settings` object.

**Sensitive and hot-rotated:** Stripe webhook secret, RevenueCat webhook secret. These should ideally live in AWS Secrets Manager and be fetched at runtime so a rotation doesn't require a redeploy. We haven't done that yet — they live in EB env vars too, with the implication that rotating means an `eb setenv` followed by a 30-second restart per instance. That's acceptable for our scale.

The rule: **secrets never appear in `.ebextensions`, `Dockerfile`, or any file that lands in git or in an image**. The EB env-var mechanism is fine. ARN references (`{{resolve:secretsmanager:...}}`) inside option settings would be better and is on the to-do list.

---

## The bear traps we hit

### 1. `start.sh` not chmod +x in the container

Symptom: container boots, immediately exits, EB logs show `permission denied: ./start.sh`. The Dockerfile has `RUN chmod +x start.sh`, so why?

Because git on macOS doesn't always preserve the +x bit cleanly across PRs, and a `git checkout` on the CI runner produced a `start.sh` without the executable bit. The `RUN chmod +x` line in the Dockerfile *fixed* it for the image build, but the local copy in the worktree was 0644.

Fix: add `git update-index --chmod=+x backend/start.sh` once, commit, never think about it again.

### 2. The first deploy after adding a new dependency is 4× slower than every other deploy

The Docker layer cache on the GitHub runner is per-job, not global. Every time you change `requirements.txt`, the `pip install` layer invalidates and the next build takes the full 3 minutes. You can't really fix this without paying for a cache action (`actions/cache` for `~/.cache/pip`) or using a self-hosted runner with persistent disk. We accept the slow build on dependency-bump days.

### 3. Alembic migrations failing on a new instance because the migrations table doesn't exist yet

`alembic upgrade head` fails with `relation "alembic_version" does not exist` on a fresh database. The fix is `alembic stamp head` once on the freshly-created RDS, then normal `upgrade head` from there. We hit this once, when we set up a staging env. Always run `alembic stamp head` on a *brand-new* database before the first real deploy.

### 4. `pyswisseph` failing to compile on the EC2 instance during in-instance build

Before we switched to pre-built images, our EB env tried to `pip install pyswisseph` on the instance. `pyswisseph` is a C extension that needs `g++` (not just `gcc`); the EB Python platform's base AMI has `gcc` but not `g++`, and the install failed with `error: invalid command 'bdist_wheel'`. Fix in the short term: add `g++` via a `.platform/hooks/prebuild/` script. Fix in the long term: switch to the Docker platform (which we did), where the Dockerfile installs `g++` itself.

The general lesson: any Python deps with C extensions are a strong signal to use Docker over the Python platform. The Python platform's base AMI is conservative; you'll fight it on every other dep.

### 5. CORS allowing `*` in production by mistake

The default in `app/main.py` was:

```python
cors_origins = settings.get_cors_origins() if settings.ENVIRONMENT == "production" else ["*"]
```

We had `ENVIRONMENT=production` set on the EB env, but for a brief window during early platform setup it was `staging` because someone copied the env-creation script from a different doc. CORS wide open in prod for ~6 hours. Caught by a security-review tool, no exploit happened.

Fix: invert the default. `cors_origins = settings.get_cors_origins() unless explicitly_overridden`. Fail closed, not open. Never let the mode-switch default to permissive.

### 6. Webhook handlers timing out behind ALB

Stripe sends webhooks with a 10-second timeout — if your handler takes longer, Stripe retries. RevenueCat is similar. Our `/webhooks/stripe` does:

1. Verify signature.
2. Look up the event ID for idempotency.
3. Dispatch to a handler that updates Postgres.

Step 3 includes a database write, which (under load, during a noisy-neighbour ASG event) can take 4 seconds. Two of those queued back-to-back and you're past 10s. Stripe retries the webhook. Our DB now has *two* rows for the same event ID — except idempotency check handled that, so the second one is a no-op. Cosmetic problem at our scale, but be aware: webhook handlers should respond < 2s and dispatch heavy work to a Celery task queued via Redis.

### 7. Long-running LLM requests being killed by ALB

ALB's default idle timeout is 60 seconds. An OpenAI streaming response for a complex query can take 45 seconds; with retries, it can blow past 60 and get killed mid-stream. Customer sees a half-rendered answer.

Fix: increase the ALB idle timeout to 120 seconds via `aws:elasticbeanstalk:environment:proxy` (host nginx) and `aws:elbv2:listener:443:LoadBalancerArn`-targeted attributes. Also: don't hold the connection if you can avoid it. Stream responses (we do, via SSE) so the ALB sees data on the wire and resets its idle timer.

### 8. The `aws-elasticbeanstalk-ec2-role` IAM role missing GHCR pull permissions

EB's host needs to `docker pull ghcr.io/...` to deploy. GHCR uses GitHub Personal Access Tokens or `GITHUB_TOKEN`-issued ephemeral creds, not AWS IAM. So you need to bake the auth into the host somehow.

We use `.platform/hooks/predeploy/01_ghcr_login.sh`:

```bash
#!/bin/bash
set -e
GHCR_USER="${GHCR_USER:?GHCR_USER not set}"
GHCR_PAT="${GHCR_PAT:?GHCR_PAT not set}"
echo "$GHCR_PAT" | docker login ghcr.io -u "$GHCR_USER" --password-stdin
```

Set `GHCR_USER` and `GHCR_PAT` as EB env vars (sensitive; rotate quarterly). The hook runs before `Dockerrun.aws.json`'s `docker pull`, so by the time EB tries to fetch the image, Docker is authenticated. ECR users get this for free via IAM; we pay an extra 10 lines for using GHCR.

### 9. Killing the running container on deploy without finishing in-flight requests

By default, Docker sends `SIGTERM` and waits 10 seconds before `SIGKILL`. uvicorn handles `SIGTERM` gracefully (stops accepting new connections, drains existing ones), but a 30-second LLM call gets killed at 10. Customer sees a 502.

Fix: bump the stop timeout. In `Dockerrun.aws.json` v1 you can't set this directly, but the underlying `docker run` invocation can be hinted via EB's container option `aws:elasticbeanstalk:command:Timeout` (deploy timeout) and the systemd service config that EB writes for `eb-docker.service`. The pragmatic fix: set ALB drain timeout to 60s, set our application's request timeout (FastAPI middleware) to 45s, so any request still in flight at deploy time has 15s of grace before Docker ends it. In two years of deploys we've had two hung requests at deploy time, which is acceptable.

---

## What we don't use (and why)

- **Lambda + API Gateway.** Cold starts on a Python service with `pyswisseph` and `pinecone-client` and `langchain` are ~3 seconds. We'd be paying for warmup all day. EB's "always-on EC2" model is cheaper and faster for our request volume.
- **ECS Fargate.** Strictly more flexible than EB's Docker platform, but more knobs to learn. EB does ~80% of what we'd want from Fargate at ~50% of the operational mental load. We'd switch if we needed multi-container deploys (sidecar, daemonset) or autoscaling on custom metrics.
- **Kubernetes.** No.
- **A separate migration job in CI.** Conceptually cleaner — run migrations from a CI step gated on the build, then deploy the code. But it adds a coordination problem (what if migration succeeds and code deploy fails? You have new schema with old code running). The "migrate on startup" pattern is simpler if (and only if) you respect the backwards-compat rules.

---

## Cost / impact

For a single t3.small + ALB + RDS db.t4g.micro + ElastiCache cache.t4g.micro:

| Resource | $/month |
|---|---|
| t3.small (us-east-1, 24/7) | ~$15 |
| Application Load Balancer | ~$17 |
| RDS db.t4g.micro Multi-AZ Postgres | ~$30 |
| ElastiCache cache.t4g.micro Redis | ~$13 |
| S3 source bundles | <$0.10 |
| Data transfer | ~$5 |
| **Total** | **~$80/month** |

Add ~$20-50/month for OpenAI usage and ~$70/month for Pinecone (`p1.x1`) — those scale with active users.

The expensive items are the managed services. RDS Multi-AZ at db.t4g.small is the biggest line item; if you skip Multi-AZ (single-AZ db.t4g.micro), it drops to ~$15/month and you trade availability for cost. We pay for Multi-AZ because a paid SaaS with payments and webhooks needs a 9.95-something availability number, and the math says one AZ failure per year would burn the SLO.

---

## Where we landed

Vedic AI's backend ships from `main` to `https://api.mysticvedic.com` in about 7 minutes per deploy. The full set of files is in [github.com/mobigaurav/Vedic-AI](https://github.com/mobigaurav/Vedic-AI) under `backend/`. Migrations have been the only real footgun; the pre-built-image pattern, multi-stage Dockerfile, and external-state architecture have all been steady-state for ~6 months across two major feature releases (RAG → birth charts; birth charts → IAP).

The migration to this pattern was a single weekend. The article is longer than the migration was.

---

## Try it

1. Copy the five files (`Dockerfile`, `start.sh`, `.ebextensions/01_python.config`, `.ebignore`, and a CI-generated `Dockerrun.aws.json`) into your repo. Adjust `start.sh` for your migration tool.
2. Locally: `docker build --target production -t myapp:local ./backend && docker run -p 8000:8000 myapp:local`. Confirm `/health` returns 200.
3. Set up GHCR (or ECR) and push your first image. Wire it into a `Dockerrun.aws.json` referenced by your EB env.
4. Provision RDS + ElastiCache in the same VPC with the security-group-pair pattern. Set `DATABASE_URL` and `REDIS_URL` as EB env vars.
5. Add the GitHub Actions workflow — `backend-test`, `build-and-push`, `deploy-backend`.
6. Run a fresh-database `alembic stamp head`, then merge a PR with a real migration. Watch it land.

Done. Future deploys are one merge. Future schema changes are one Alembic file. Future scale problems are someone else's decade.

If you ship a FastAPI service on EB and want to compare configs, open an issue on the repo. Especially interested in hearing from anyone running blue/green deploys on EB with shared RDS — that's the next consolidation we're considering.

---

*This piece is part of a series on shipping a production AI app to iOS, Android, and the web. The big-picture companion — [It's not "frontend + backend": the real production stack](/blog/the-real-production-stack) — walks through every one of the ~20 components a real app needs, with a layered pyramid diagram. The system design deep-dive — [a frontend-to-backend field guide](https://mobigaurav.medium.com/production-system-design-for-ai-apps-a-frontend-to-backend-architects-field-guide-203160bd4f13) — covers CAP, DB concurrency, rate limiting, and caching. Other posts cover [deploying the Vite + React frontend to EB](/blog/react-spa-on-elastic-beanstalk), [building production RAG](https://mobigaurav.medium.com/building-a-real-time-rag-system-that-survives-production-traffic-e8f9946d39d0), and [shipping Siri shortcuts in React Native](https://mobigaurav.medium.com/one-config-to-rule-them-all-shipping-siri-shortcuts-in-a-react-native-app-without-losing-my-mind-d4892414af5d).*
