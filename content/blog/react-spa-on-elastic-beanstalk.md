---
title: "Deploying a Vite + React SPA to AWS Elastic Beanstalk on a Docker Platform: An End-to-End Architect's Guide"
description: "The Node.js platform looks easier on day one. The Docker platform stops hurting on day thirty. Here's the full pattern — every file, every option, every footgun — for taking a Vite-built React app from `npm run dev` to a production EB environment that survives instance memory pressure, deprecated platforms, and zero-downtime cutovers."
date: "2026-06-23"
category: "Engineering"
app: "vedic-ai"
tags: ["React", "Docker", "AWS"]
---

## TL;DR

If you're deploying a Vite + React static SPA to AWS Elastic Beanstalk:

- **Don't use the Node.js platform.** Use **Docker on Amazon Linux 2023.** Your build is reproducible, your platform isn't being deprecated every 18 months, and you stop worrying about whether `npm ci` runs out of RAM during a deploy.
- **Build the static bundle inside a multi-stage Dockerfile.** Serve it from **nginx** in a second stage. The whole "production" image is ~50 MB.
- **Use `.ebextensions/01_environment.config`** with `aws:ec2:instances` (Launch Templates), not `aws:autoscaling:launchconfiguration` (the deprecated Launch Configurations API). New AWS accounts after Oct 2024 cannot create LCs and will reject the stack.
- **Add `.ebextensions/02_https.config`** for the HTTPS:443 listener with your ACM cert. Without it, your custom domain gets connection-reset on cutover.
- **Add a `/healthz` endpoint in nginx** that returns 200 with `access_log off`. Wire it up as both `aws:elasticbeanstalk:application: Application Healthcheck URL` and the container `HEALTHCHECK`.
- **Cut over with `swap-environment-cnames`.** Spin up a new env on the new platform, verify it serves, swap CNAMEs against the old env, terminate the old one a day later. Zero downtime, instant rollback.

This article walks every one of those decisions, every file you need, what the deprecated patterns look like, and the bear traps we hit migrating from a Node.js 20 platform that was OOMing on `t3.micro` to a Docker AL2023 platform that's been steady-state since.

If you only want the files, skip to "Show me the files."

---

## Why this is harder than it looks

A Vite SPA is a static bundle. Logically, deploying it should be:

```
npm run build  →  upload dist/ to S3 + CloudFront
```

That's it. That's the whole problem. CloudFront in front of S3 is the textbook answer for static SPAs and you should consider it first. So why are we using Elastic Beanstalk?

In our case (and probably yours, if you're reading this):

1. We had a **Node + nginx + Docker dev loop already** (`docker compose up`) and wanted prod parity.
2. We were already running an **EB backend** in the same VPC, account, and IAM model. One control plane, one CloudFormation stack pattern, one deploy idiom.
3. We wanted `/api` proxy headers and security headers controlled by the **same nginx config** that exists in the repo.
4. We wanted **per-environment build args** baked into the bundle (`VITE_API_URL`) without inventing a separate CI step.

So EB is the right answer for some teams. Now we need to pick which EB platform.

### The Node.js platform is a trap (for static-bundle workloads)

The seductive option is `Node.js 20 running on 64bit Amazon Linux 2023`. EB will run `npm install`, run your `Procfile`, set up nginx in front of your app, configure logs, etc. Looks great in the AWS console wizard.

Here's what actually happens:

1. EB unpacks your zip into `/var/app/staging/`.
2. Runs `npm install` (or your hook).
3. Runs `npm start` (from your `Procfile`).
4. Sets up its own nginx in front of your app on the standard port.

For a Vite SPA you don't have a long-running Node process to start. So you compromise:

- A `Procfile` that runs `serve dist -s -l 8080`, which means installing `serve` as a runtime dependency (extra deps that don't need to be there in production).
- Or a `.platform/hooks/prebuild/` script that runs `npm ci --include=dev && npm run build` to produce `dist/`.

Both work — until they don't. The prebuild hook is what we had:

```bash
#!/bin/bash
set -e
cd /var/app/staging
npm ci --include=dev
npm run build
```

The day we landed an IAP feature that added RevenueCat + analytics + RN deps to the lockfile, this script started running out of memory on `t3.micro` (1 GiB RAM). The deploy "succeeded" from an EB-event-stream perspective right up until the instance stopped responding to the deploy command:

```
[ERROR] Unsuccessful command execution on instance id(s) 'i-0701c1e7d5ba3ef54'. Aborting the operation.
[ERROR] Failed to deploy application.
```

That instance was stuck `Updating` + `Red` for an hour because the deploy partially completed before the OOM, and nothing else could touch the env until we manually rebuilt it.

### The Docker platform is the right answer

The fix isn't "bump to t3.small." (We did, but that just buys time.) The fix is to stop treating "build the bundle" as a deploy-time task on a tiny shared instance. Build the bundle in a deterministic, layer-cached, off-instance-or-on-instance step that doesn't share memory with the system that ALB just routed traffic to.

That's what Docker buys you on EB:

- Multi-stage build → tiny final image.
- nginx in your container, not EB's host nginx → one nginx config, one source of truth.
- Same image runs in `docker compose up` locally and on EB → real parity.
- Platform updates are just "newer Docker daemon" → not "Node 18 EOL, migrate by Friday."

The cost: you need to know a little Docker. But you already do, because you have a backend Dockerfile.

---

## The cast (what each piece is doing, and why it's there)

If you're new to AWS, the next ten paragraphs are the most useful in this article. Skip them if you've shipped to EB before.

**Elastic Beanstalk (EB).** AWS's "give me a managed platform for a web app" service. You hand it a source bundle (zip) and a *platform* (Docker, Node.js, Python, Java, etc.). EB provisions and operates the EC2 instances, the load balancer, the auto-scaling group, the CloudWatch alarms, the deploy pipeline, the rolling-update logic, and the IAM roles. You operate the app code. Think of it as "Heroku, but it runs in your AWS account, you can SSH into the boxes, and the bill is on AWS." Behind the scenes, EB is just a CloudFormation template that wires together: an ALB, an ASG, a Launch Template, EC2 instances, security groups, an S3 bucket for source bundles, and an IAM instance profile. We're using EB because we already had it for our backend and a single control plane is simpler than two.

**EB platform.** The base AMI + agent code that runs on the EC2 instance. We're on `64bit Amazon Linux 2023 v4.13.1 running Docker`. That tells you four things: the OS (Amazon Linux 2023, AWS's RHEL-derivative), the architecture (64-bit), the platform version (4.13.1, bumped roughly monthly with security patches), and the runtime hook (Docker — meaning EB knows how to find a Dockerfile or Dockerrun.aws.json in your bundle and `docker build` / `docker run` accordingly).

**Docker.** The runtime that takes our `Dockerfile` and produces a container image. On EB's Docker platform, the EC2 instance has the Docker daemon already installed; when EB unpacks our source bundle, it sees the Dockerfile, runs `docker build` on the instance itself, and runs the resulting container as a systemd service (`eb-docker.service`). Why Docker for a static SPA? Because the multi-stage build lets us compile the Vite bundle in a Node image and serve it from a slim nginx image — same definition runs locally via `docker compose up`. One source of truth, no platform-specific deploy logic.

**Multi-stage Dockerfile.** A Dockerfile with multiple `FROM` lines, each starting a new "stage." Each stage produces an intermediate image; the final image is whatever stage you `--target` (defaults to the last one). We use stages for `base`, `deps`, `development` (HMR), `builder` (runs `vite build`), and `production` (nginx serving the built bundle). Only the `production` stage ships to EB; intermediate stages exist for caching and dev parity.

**nginx.** The HTTP server that lives inside our final image. It does three jobs: serves `dist/index.html` and `dist/assets/*` with the right cache headers, falls back to `index.html` for client-side routes (so `/birth-chart` works on a hard refresh), and exposes a cheap `/healthz` endpoint for ALB and the container HEALTHCHECK to ping. We picked nginx (over `serve`, `caddy`, `static-server`) because it's been the default for a decade, the config is the most-Googled thing in DevOps, and it's already on every other service we run.

**Application Load Balancer (ALB).** AWS's L7 load balancer (HTTP/HTTPS-aware, can route by path/host). EB provisioned this for us when we set `LoadBalancerType=application` at env creation. Its job is to terminate TLS (HTTPS-in, HTTP-out to our instance), route traffic to the EC2 instances in the auto-scaling group, and gate which instances are "in service" based on health checks. Two listeners: `:80` (HTTP) and `:443` (HTTPS, with our ACM cert). Both forward to the target group on the instance's port 80, where EB's host nginx (yes, *another* nginx) reverse-proxies to our container.

**ACM (AWS Certificate Manager).** Where the TLS cert for `mysticvedic.com` lives. ACM issues free public certs validated via DNS (a CNAME in the hosted zone) and rotates them automatically. The cert is referenced by ARN in `.ebextensions/02_https.config` and bound to the ALB's `:443` listener. If the cert weren't free, this would be a different conversation; for SaaS-y customer-facing apps, ACM + ALB is the path of least resistance.

**Route 53.** AWS's authoritative DNS service. Our domain `mysticvedic.com` is registered with Route 53, so the *hosted zone* lives in our AWS account. The apex (`mysticvedic.com.`) and `www.` are both Route 53 ALIAS A records pointing at the ALB's DNS name. ALIAS is an AWS-specific record type that behaves like a CNAME but works at the apex of a domain (CNAMEs can't, per DNS RFC) and resolves at AWS's DNS resolver level so there's no extra DNS hop. The 60-second TTL is what makes blue/green cutovers practical — flip the ALIAS, customers see the new env in under a minute.

**EC2 + Auto Scaling Group (ASG).** EC2 is the underlying VM. We run `t3.small` (2 vCPU, 2 GiB RAM) — small enough that the bill's invisible, big enough that `npm ci` doesn't OOM during a fresh deploy. The ASG is what gives EB its "self-healing" property: if the instance fails its ALB health check or the underlying hardware dies, the ASG terminates it and launches a replacement from the Launch Template, which re-pulls the source bundle and rebuilds the container. Min 1, max 2; we don't need autoscaling for a static SPA, but the ASG-level redundancy is what keeps a one-instance prod from being a single point of failure during deploys.

**S3 (source bundle storage).** Every EB application version is a zip stored in `s3://elasticbeanstalk-<region>-<account>/<app-name>/`. EB's "create application version" call takes an S3 reference and registers it; EB's "update environment" call tells the EC2 instance to pull that zip and redeploy. We never `scp` code anywhere; everything goes through S3.

**CloudWatch.** AWS's logs + metrics service. EB streams the EC2 instance's `/var/log/eb-engine.log`, `eb-hooks.log`, `nginx/access.log`, and your container's stdout/stderr to CloudWatch Logs (if you enable it via `aws:elasticbeanstalk:cloudwatch:logs`). It's also where `/healthz` 5xx rates and ALB target health show up as metrics. We mostly use it for after-the-fact deploy forensics; live tailing is via `aws elasticbeanstalk request-environment-info`.

**IAM instance profile.** The role attached to the EC2 instance that grants permissions for: pulling source bundles from S3, writing logs to CloudWatch, registering with the ALB, etc. We use `aws-elasticbeanstalk-ec2-role` (the AWS-managed default). If you need to grant the running app additional AWS access (e.g., reading from a secrets manager or a private S3 bucket), you'd attach extra policies here.

**`.ebextensions/`.** A directory in your source bundle that contains YAML config files EB applies to the environment on every deploy. We use it for two things: setting instance type, IAM role, and ASG sizing (`01_environment.config`); and configuring the HTTPS listener (`02_https.config`). Anything you'd otherwise click in the EB console belongs here, version-controlled with the code.

**`Dockerrun.aws.json` (we don't use it).** EB's alternative to a Dockerfile-based bundle: a tiny JSON manifest that points at a pre-built image in ECR. It's the right pattern when you have a CI step that builds + pushes images, and you want EB to *just pull and run* (faster deploys, no in-instance build). For a small team without ECR yet, the in-instance Dockerfile pattern is one less moving part.

The data path on a single request looks like:

```
user → Route 53 (ALIAS resolves to ALB DNS)
     → ALB :443 (TLS termination via ACM cert)
     → ALB target group (health-checked)
     → EC2 instance :80 (host nginx)
     → Docker container :80 (our nginx)
     → static files from /usr/share/nginx/html  (or /healthz handler)
```

Six hops. The first three are AWS-managed and you don't think about them. The last three are in your Dockerfile + nginx.conf and you control completely.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                         Local dev                                │
│                                                                  │
│   docker compose up  →  vite dev server (HMR) on :3000           │
│                         OR                                       │
│   docker build --target production  →  nginx :80 with built bundle │
└────────────────────────────┬─────────────────────────────────────┘
                             │
                             │ git push (PR → dev → main)
                             ▼
┌──────────────────────────────────────────────────────────────────┐
│                          Build artifact                          │
│                                                                  │
│   tar czf source.zip  (Dockerfile + src/ + nginx.conf            │
│                        + .ebextensions/ + .dockerignore)         │
│                                                                  │
│   aws s3 cp source.zip s3://elasticbeanstalk-<region>-<acct>/    │
│   aws elasticbeanstalk create-application-version                │
└────────────────────────────┬─────────────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────────────┐
│         Elastic Beanstalk environment (Docker / AL2023)          │
│                                                                  │
│   ┌─────────────┐   ┌─────────────┐   ┌────────────────────────┐ │
│   │     ALB     │──▶│  EC2 (t3.s) │──▶│ nginx container :80    │ │
│   │  (HTTPS in) │   │   Docker    │   │  (built static bundle) │ │
│   └─────────────┘   └─────────────┘   └────────────────────────┘ │
│         ▲                                                        │
│         │ /healthz                                               │
│                                                                  │
│   .ebextensions sets InstanceTypes, IAM role, healthcheck URL    │
│   Container HEALTHCHECK monitors itself                          │
└────────────────────────────┬─────────────────────────────────────┘
                             │
                             ▼
              Route 53 ALIAS → ALB or EB CNAME
```

Two layers of health-checking — ALB at `/healthz` for traffic routing, container `HEALTHCHECK` for ECS-style restart-on-unhealthy. Both point at the same nginx endpoint. One source of truth.

---

## Show me the files

Five files. That's it.

### `frontend/Dockerfile`

```dockerfile
ARG NODE_VERSION=20-bookworm-slim
ARG NGINX_VERSION=1.25-alpine

# ---------- base ----------
FROM node:${NODE_VERSION} AS base
WORKDIR /app

# ---------- deps ----------
FROM base AS deps
COPY package.json package-lock.json* ./
# Force install of dev deps (vite, typescript) regardless of NODE_ENV in
# the parent shell — needed for the build stage.
RUN npm ci --include=dev

# ---------- development (used by docker compose, not by EB) ----------
FROM base AS development
ENV NODE_ENV=development
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]

# ---------- builder ----------
FROM base AS builder
# Vite reads VITE_* env at build time and bakes them into the static bundle.
# Provide via --build-arg in CI or via .ebextensions Docker option_settings.
ARG VITE_API_URL=https://api.example.com
ENV VITE_API_URL=${VITE_API_URL}
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---------- production (nginx-served static bundle) — EB runs this one ----------
FROM nginx:${NGINX_VERSION} AS production
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://localhost/healthz || exit 1
CMD ["nginx", "-g", "daemon off;"]
```

Things that matter here, that aren't obvious:

- **Multi-stage with a shared `deps` layer.** When `package-lock.json` doesn't change, the `deps` layer is cached and the build is ~3 seconds. When it does, you reinstall once and re-use across `development` and `builder`.
- **`npm ci --include=dev`.** If you `export NODE_ENV=production` anywhere in your shell, npm silently skips devDependencies. Vite is a devDependency. Your build will fail with "vite: command not found" and you'll spend an hour debugging it. Force the flag.
- **`ARG VITE_API_URL` in the `builder` stage, not `production`.** Vite resolves env at *build* time, not container-start time. The default value is the fallback if no `--build-arg` is passed. The actual prod value comes from `.ebextensions` (or your CI) at build time.
- **`HEALTHCHECK` inside the image.** Docker daemon will mark the container unhealthy and EB's health agent will restart it without ALB ever needing to be involved.

### `frontend/nginx.conf`

```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript application/xml+rss text/javascript image/svg+xml;
    gzip_min_length 1024;

    # Security headers
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;

    # Static asset caching (Vite emits hashed filenames).
    location /assets/ {
        try_files $uri =404;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Health endpoint for container HEALTHCHECK and EB ALB.
    location = /healthz {
        access_log off;
        default_type application/json;
        return 200 '{"status":"ok"}';
    }

    # SPA fallback: every unknown route returns index.html so react-router can handle it.
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Things that matter:

- **`location = /healthz` with `access_log off`.** ALB will hammer this every 30 seconds. You don't need it polluting your logs. The `=` makes it an exact match, faster than a regex.
- **`/assets/` block first, then the file-extension regex, then the SPA fallback.** Order matters in nginx. The hashed-filename assets get a year-long immutable cache. Random unknown paths go to `index.html` so react-router can take over.
- **No `/api` proxy in production.** Your frontend talks to `https://api.example.com` directly via CORS. The local-dev `/api` proxy belongs in `vite.config.ts`, not in your production nginx, because you don't want one EB env knowing about another's CNAME.

### `frontend/.ebextensions/01_environment.config`

```yaml
option_settings:
  aws:elasticbeanstalk:application:environment:
    NODE_ENV: "production"

  aws:elasticbeanstalk:application:
    Application Healthcheck URL: "/healthz"

  aws:elasticbeanstalk:healthreporting:system:
    SystemType: enhanced

  # Launch Templates (required for new AWS accounts — Launch Configurations were
  # deprecated Oct 2024). InstanceType MUST be under aws:ec2:instances, not
  # aws:autoscaling:launchconfiguration, otherwise EB falls back to legacy mode
  # and CFN rejects the stack with "Launch Configuration creation is not available".
  aws:ec2:instances:
    InstanceTypes: t3.small

  aws:autoscaling:launchconfiguration:
    IamInstanceProfile: aws-elasticbeanstalk-ec2-role

  aws:autoscaling:asg:
    MinSize: 1
    MaxSize: 2

  aws:elb:healthcheck:
    HealthyThreshold: "3"
    Interval: "30"
    Timeout: "5"
    UnhealthyThreshold: "5"
```

Things that matter:

- **`aws:ec2:instances` not `aws:autoscaling:launchconfiguration` for `InstanceTypes`.** This is the single biggest footgun in EB right now. AWS deprecated EC2 Launch Configurations in October 2024. New accounts can't create them. If you put `InstanceType: t3.small` under `aws:autoscaling:launchconfiguration` (as every old tutorial says), the CFN stack creation will fail with a confusing "Launch Configuration creation is not available" error that will make you question your career choices. Use `aws:ec2:instances → InstanceTypes`.
- **`t3.small`, not `t3.micro`.** `npm ci --include=dev` for a real React app uses ~1.4 GiB peak. `t3.micro` is 1 GiB. Math says no. `t3.small` is 2 GiB and costs $15/month. Pick your battles.
- **`Application Healthcheck URL: /healthz`.** Without this, EB defaults to checking `/`, which serves `index.html` and is fine, but `/healthz` is cheaper and gives you a clean signal divorced from whether your bundle has bugs.
- **No `EnvironmentType` here.** That gets set when you create the env (LoadBalanced or SingleInstance). If you put it in `.ebextensions`, you can't change it without recreating the env, and that's a sharp edge waiting to cut.

### `frontend/.ebextensions/02_https.config`

```yaml
# HTTPS listener on port 443 with ACM cert.
# Without this, the env only listens on HTTP/80 and your custom domain
# (https://mysticvedic.com) gets connection-reset on cutover.

option_settings:
  aws:elbv2:listener:443:
    Protocol: HTTPS
    ListenerEnabled: "true"
    SSLCertificateArns: "arn:aws:acm:us-east-1:123456789012:certificate/00000000-0000-0000-0000-000000000000"
    DefaultProcess: default
```

Why this is its own file (not merged into `01_environment.config`): the ACM cert ARN is environment-specific, and you may want to disable the HTTPS listener in dev envs that don't have a domain. Splitting it makes it easy to omit `02_https.config` from a dev env's bundle. Both files get applied in lexical order, so naming them `01_*` and `02_*` makes the intent obvious.

The cert ARN must already exist in ACM in the same region as your env. If you don't have one, follow the AWS console's "Request a public certificate" flow against your hosted zone — DNS validation is a single Route 53 record (you'll see the validation CNAME already in our hosted zone listing above) and takes ~5 minutes to issue.

### `frontend/.dockerignore`

```
# Keep EB's docker build context lean.
node_modules
dist
build
coverage
.cache
.vite

# VCS / editor
.git
.gitignore
.vscode
.idea
*.log

# Tests / docs
tests
test-results
playwright-report
**/*.test.*
**/*.spec.*

# Local env (real values come from EB env vars, baked at build via ARG)
.env
.env.local
.env.development
.env.production.local

# Misc artifacts that should never go into the image
*.tsbuildinfo
.DS_Store
```

Skipping this is the second-biggest footgun. Without it, `docker build` ships your local `node_modules` (could be hundreds of MB, with platform-specific binaries that won't run on Linux) into the build context. Build slows by an order of magnitude. The image bloats. The EB upload (S3-bound zip) bloats.

A 30-line `.dockerignore` is the difference between a 500 KB EB source bundle and a 200 MB one. Spend the time.

### `frontend/package.json` (relevant scripts)

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

That's it. No `start`. No `serve dist -s -l 8080`. The Docker `production` stage runs `nginx`, not Node. You don't need a Node entry point in the bundle at all.

---

## Local dev, prod parity

A docker-compose that mirrors the prod image structure:

```yaml
# docker-compose.yml
services:
  frontend:
    build:
      context: ./frontend
      target: development
    ports:
      - "3000:3000"
    volumes:
      - ./frontend:/app
      - /app/node_modules
    environment:
      VITE_API_URL: http://localhost:8000/api
```

Day-to-day you run `docker compose up frontend` and get HMR on port 3000. Pre-deploy sanity check is one command:

```bash
docker build --target production -t myapp-frontend:local ./frontend
docker run -p 19090:80 myapp-frontend:local
curl http://localhost:19090/healthz   # → {"status":"ok"}
```

If that works, EB will work. The remaining variables are environment vars and ALB config, not code.

---

## The deploy script

The whole deploy is six lines of shell. Save as `scripts/deploy-frontend.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail

APP_NAME="frontendv2"
ENV_NAME="frontend-docker-env"
BUCKET="elasticbeanstalk-us-east-1-$(aws sts get-caller-identity --query Account --output text)"
VERSION="frontend-$(date +%Y%m%d-%H%M%S)-$(git rev-parse --short HEAD)"

# 1. Package the source. .dockerignore is for docker; .ebignore (or this tar)
#    is for the EB upload. Same exclusions.
cd frontend
tar --exclude='node_modules' --exclude='dist' --exclude='.git' \
    --exclude='coverage' --exclude='.env*' --exclude='tests' \
    -czf /tmp/$VERSION.zip .

# 2. Upload to the EB-owned S3 bucket.
aws s3 cp /tmp/$VERSION.zip "s3://$BUCKET/$APP_NAME/$VERSION.zip"

# 3. Register as an EB application version.
aws elasticbeanstalk create-application-version \
    --application-name "$APP_NAME" \
    --version-label "$VERSION" \
    --source-bundle "S3Bucket=$BUCKET,S3Key=$APP_NAME/$VERSION.zip" \
    --description "$(git log -1 --pretty=%B | head -1)"

# 4. Tell the env to use the new version.
aws elasticbeanstalk update-environment \
    --environment-name "$ENV_NAME" \
    --version-label "$VERSION"

echo "Deploy started. Watch with: aws elasticbeanstalk describe-events --environment-name $ENV_NAME --max-items 20"
```

We use `tar`+`zip`-equivalent commands instead of the `eb` CLI deliberately. The `eb` CLI is fine, but it requires a `pip install awsebcli` everywhere you deploy from, including CI. The above script needs only `aws-cli`, which is on every developer machine and every GitHub Actions runner by default.

The deploy step is fast: EB only needs to download the new bundle and run `docker build`. With a healthy Docker layer cache on the EC2 instance, that's ~30 seconds for an unchanged-lockfile deploy and ~2 minutes for a full rebuild.

---

## The pipeline: GitHub Actions → Elastic Beanstalk

The shell script above is what you'd run from your laptop. In production we don't deploy from laptops — we let GitHub Actions do it on every merge to `main`. Same six commands, wrapped in a workflow that also runs tests, gates the deploy on those tests passing, and records a deploy summary.

Here's the relevant slice of `.github/workflows/ci-cd.yml`:

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, dev]
  pull_request:
    branches: [main, dev]

env:
  AWS_REGION: us-east-1
  PROD_FRONTEND_URL: https://mysticvedic.com

jobs:
  # 1. Tests run on every push and PR. Required to pass before deploy.
  frontend-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm', cache-dependency-path: frontend/package-lock.json }
      - run: cd frontend && npm ci
      - run: cd frontend && npm run type-check
      - run: cd frontend && npm test -- --run
      - run: cd frontend && npm run build      # Build sanity-check; artifact discarded.

  # 2. Deploy gate. Only on push to main, only after tests pass, only if frontend changed.
  deploy-frontend:
    needs: [frontend-test]
    runs-on: ubuntu-latest
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    environment:
      name: production
      url: https://mysticvedic.com
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }

      # 2a. Skip deploy if the diff doesn't touch frontend/.
      - name: Detect changes
        id: diff
        run: |
          CHANGED=$(git diff --name-only ${{ github.event.before }} ${{ github.sha }})
          if echo "$CHANGED" | grep -qE '^frontend/'; then
            echo "frontend_changed=true" >> $GITHUB_OUTPUT
          else
            echo "frontend_changed=false" >> $GITHUB_OUTPUT
          fi

      # 2b. Build the source bundle the same way the laptop script does.
      - name: Package source
        if: steps.diff.outputs.frontend_changed == 'true'
        id: package
        run: |
          VERSION="frontend-$(date +%Y%m%d-%H%M%S)-$(echo ${{ github.sha }} | cut -c1-7)"
          cd frontend
          zip -r ../$VERSION.zip . \
              -x "node_modules/*" -x ".git/*" -x "*.log" -x "coverage/*" -x "dist/*"
          cd ..
          echo "version=$VERSION" >> $GITHUB_OUTPUT
          echo "bundle=$VERSION.zip" >> $GITHUB_OUTPUT

      # 2c. Hand off to a community action that wraps create-app-version + update-environment.
      - name: Deploy to Elastic Beanstalk
        if: steps.diff.outputs.frontend_changed == 'true'
        uses: einaregilsson/beanstalk-deploy@v22
        with:
          aws_access_key: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws_secret_key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          application_name: frontendv2
          environment_name: frontend-docker-env
          version_label: ${{ steps.package.outputs.version }}
          region: ${{ env.AWS_REGION }}
          deployment_package: ${{ steps.package.outputs.bundle }}
          wait_for_deployment: true
          wait_for_environment_recovery: 300

      # 2d. Smoke-test the public URL after the deploy reports success.
      - name: Verify deployment
        if: steps.diff.outputs.frontend_changed == 'true'
        run: |
          sleep 30
          curl -fsS ${{ env.PROD_FRONTEND_URL }}/healthz
```

A few details worth understanding:

**`einaregilsson/beanstalk-deploy@v22`** is a thin community action that does the same `aws s3 cp` → `create-application-version` → `update-environment` → `wait` dance you'd do by hand. It's well-maintained and the source is ~100 lines of JS — read it before trusting it. We use it because it includes the wait-and-poll loop for free; if you'd rather not depend on a third-party action, the same workflow with raw `aws-cli` calls is straightforward (and is the fallback we keep documented in the deploy script above).

**Path-based change detection** matters because the workflow is shared between backend and frontend. If a PR only changes `backend/`, we don't want to redeploy the frontend (it doesn't need it, and even a no-op redeploy uses ALB capacity briefly). The `git diff --name-only` step gates the deploy.

**`environment: name: production`** is a GitHub Environments feature — it gates the job behind any rules you've configured (manual approval, branch restrictions, secrets scoping). For us, the production environment scopes `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` so PRs from forks can never see them.

**No secrets in the bundle.** `VITE_API_URL`, `VITE_POSTHOG_KEY`, `VITE_AMPLITUDE_KEY` and friends are baked into the JS bundle at build time, so they're inherently public. They're set as `aws:elasticbeanstalk:application:environment` options on the EB env (configured once in the AWS console or via `.ebextensions`), and the Dockerfile picks them up via `ARG VITE_API_URL=...`. Truly secret values (RevenueCat webhook secrets, Pinecone keys) live on the *backend* env's option settings and never enter the frontend bundle at all.

**Total time from `git push` to live in prod**: ~6 minutes for a typical PR — 2 minutes for tests, 30 seconds for the bundle + S3 upload, 2-3 minutes for EB to pull + `docker build` + ALB target health, 30 seconds for the post-deploy curl. Fast enough that "merge a hotfix and watch it land before the standup ends" is the normal experience.

If a deploy fails the post-deploy `curl /healthz`, the previous version is still serving — EB only swaps the live target group after the new one is healthy. To roll back, you re-run a previous successful workflow, or:

```bash
aws elasticbeanstalk update-environment \
    --environment-name frontend-docker-env \
    --version-label <previous-good-version>
```

Versions are kept in S3 and registered with the EB app indefinitely (EB will start aging them out at 500+; tweak the lifecycle policy if you ever hit that).

---

## The cutover (zero-downtime platform migration)

The reason you don't recreate the existing env in place: EB platform changes (e.g., Node.js 20 → Docker AL2023) require terminating and recreating, which is a deploy-time outage on a live customer-facing app.

The right pattern is **CNAME swap**:

```bash
# 1. Create new env on the new platform with the same app version
aws elasticbeanstalk create-environment \
    --application-name frontendv2 \
    --environment-name frontend-docker-env \
    --solution-stack-name "64bit Amazon Linux 2023 v4.13.1 running Docker" \
    --version-label "$VERSION" \
    --tier Name=WebServer,Type=Standard \
    --option-settings \
      'Namespace=aws:elasticbeanstalk:environment,OptionName=EnvironmentType,Value=LoadBalanced' \
      'Namespace=aws:elasticbeanstalk:environment,OptionName=LoadBalancerType,Value=application'

# 2. Wait for it to be Ready + Healthy
aws elasticbeanstalk wait environment-exists \
    --environment-names frontend-docker-env

# 3. Smoke-test the new env via its CNAME directly (NOT via the prod domain)
curl -s https://frontend-docker-env.eba-XXXX.us-east-1.elasticbeanstalk.com/healthz
# → {"status":"ok"}

# 4. Swap CNAMEs. The prod domain now points at the new env in seconds —
#    *if* your custom domain is a Route 53 ALIAS pointing at the EB CNAME.
aws elasticbeanstalk swap-environment-cnames \
    --source-environment-name Frontendv2-env \
    --destination-environment-name frontend-docker-env

# 5. Wait 24h. If anything goes wrong, swap back. Otherwise:
aws elasticbeanstalk terminate-environment \
    --environment-name Frontendv2-env
```

The CNAME swap is a Route 53 record update on the EB-managed `*.elasticbeanstalk.com` domain. If your custom domain (`mysticvedic.com`, `www.example.com`) is a Route 53 ALIAS to the EB CNAME, the swap is transparent — TTL is 60 seconds and the CNAME resolves to the new env's ALB on the next DNS query.

**If your custom domain is a Route 53 ALIAS pointing directly at the old ALB DNS** (`dualstack.awseb--AWSEB-XXXX.us-east-1.elb.amazonaws.com.`), the CNAME swap won't help you — you have to update the Route 53 ALIAS target instead. This is what we hit on cutover. Check first:

```bash
aws route53 list-resource-record-sets --hosted-zone-id Z<your-zone> \
    --query 'ResourceRecordSets[?Type==`A` && Name==`yourdomain.com.`].AliasTarget'
```

If the `DNSName` is `<env-cname>.elasticbeanstalk.com.` → CNAME swap works. If it's `dualstack.awseb--...elb.amazonaws.com.` → you need a Route 53 record update (see trap #9 below).

There's one more piece: the **ACM certificate listener**. The new env starts with only HTTP:80 by default. Your prod domain is HTTPS, so the ALB needs port 443 with the cert before you cut over, or `https://yourdomain.com` returns connection-reset for the seconds it takes to add the listener. Add it before flipping DNS — see `frontend/.ebextensions/02_https.config` in the file inventory above.

---

## The bear traps we hit

### 1. `npm ci` silently dropping devDependencies

Our `.platform/hooks/prebuild/01_install_and_build.sh` had:

```bash
npm ci
```

EB sets `NODE_ENV=production` for some platform versions and not others, and `npm ci` honors `NODE_ENV=production` by skipping `devDependencies`. The build would fail with "vite: command not found." We added `--include=dev` and verified explicitly. In Docker, `NODE_ENV` is whatever the Dockerfile says, never inherited from EB. One less variable.

### 2. `aws:autoscaling:launchconfiguration` rejecting Launch Templates

The CFN error message is:

```
The following resource(s) failed to create: [AWSEBAutoScalingGroup].
The Launch Configuration creation operation is not available in your account.
Use launch templates to create configuration templates for your instances.
```

The fix is one line: move `InstanceType` to `aws:ec2:instances → InstanceTypes` and you're done. We hit this on a fresh AWS account; older accounts created before Oct 2024 can use either. Always use the new namespace.

### 3. `502 Bad Gateway` for the first 3 minutes after env creation

The EC2 instance is up. EB's host nginx is up. ALB is routing. But your container is still doing `docker build` and your `Application Healthcheck URL` returns 502 because there's nothing on port 80 yet. This is fine. EB events will show `Environment health has transitioned from Pending to Ok` once the container is up and `/healthz` returns 200. Wait the 3 minutes. Don't roll back.

### 4. Forgetting `.dockerignore`, then wondering why deploys take 8 minutes

Your repo has `node_modules/` (1.2 GB), `dist/` (50 MB), `playwright-report/` (200 MB), `coverage/` (40 MB). Without `.dockerignore`, all of that goes into the EB source zip and into the Docker build context. The fix is the file above. Local `docker build` time goes from 3 minutes to 4 seconds because the context isn't being recopied on every layer.

### 5. The same env stuck `Updating` + `Red` for hours after a failed deploy

When a deploy times out on the prebuild hook, EB doesn't always release the lock. You can't `eb deploy` again, you can't change settings, you can't even abort. Three options:

- Wait for AWS to clear it on a 1-hour timeout.
- Force-rebuild the env (terminate the EC2 instance manually; the ASG will replace it).
- Create a new env on the side and CNAME-swap (the strategy we used here).

The third option is what production maturity looks like. Don't fight a stuck env; route around it.

### 6. Vite build args being baked into the wrong env

`VITE_API_URL` is baked into the JS bundle at build time. So is `VITE_AMPLITUDE_KEY`, `VITE_POSTHOG_KEY`, etc. Once the bundle is built, those values are immutable until you rebuild. This means:

- A `dev` env and a `prod` env need **different bundles**. You can't reuse one across stages.
- Setting `VITE_API_URL` via `eb setenv` after deploy does **nothing** unless you trigger a rebuild — and the rebuild needs to actually invalidate the Docker build cache for the `builder` stage (which it will, because `ARG`s force layer invalidation).

In our deploy script, we either pass `--build-arg VITE_API_URL=...` to `docker build` directly (CI path), or we set it in `.ebextensions` `aws:elasticbeanstalk:application:environment` and let EB pass it as a Docker env var to the build (which the Dockerfile picks up via `ARG VITE_API_URL=${VITE_API_URL}` referencing the env). Either works. Be deliberate.

### 7. EB pre-pulls `FROM` images BEFORE running `docker build` — and it doesn't expand `ARG`

This one cost us an extra deploy cycle. We had:

```dockerfile
ARG NODE_VERSION=20-bookworm-slim
ARG NGINX_VERSION=1.25-alpine

FROM node:${NODE_VERSION} AS base
# ...
FROM nginx:${NGINX_VERSION} AS production
```

This is a perfectly valid Dockerfile. `docker build` resolves the ARGs at build-time and pulls the right tags. **EB does not.**

EB's `eb-engine` does a naive regex scan of every `FROM` line at deploy time, attempts `docker pull <whatever-the-FROM-line-says>` for each unique base image, **before** ever invoking `docker build`. Our deploy logs were:

```
[INFO] found images [node:${NODE_VERSION} nginx:${NGINX_VERSION}] in Dockerfile
[INFO] Running command: docker pull node:${NODE_VERSION}
[WARN] failed: docker pull node:${NODE_VERSION}: invalid reference format
[ERROR] failed to pull docker image
```

Fix: hardcode the tags in `FROM` lines:

```dockerfile
FROM node:20-bookworm-slim AS base
FROM nginx:1.25-alpine AS production
```

`ARG` is still fine for build-time variables that the build itself uses (like `VITE_API_URL`). Just not for the image references in `FROM`. Hardcode those, document the version in a comment, bump it via an explicit edit when you upgrade.

### 8. EB's host nginx routes to the FIRST `EXPOSE` it finds, not the last stage's

Same theme as trap #7: EB's deploy engine does its own static analysis of the Dockerfile and gets it subtly wrong.

We had a multi-stage Dockerfile with `EXPOSE 3000` in the `development` stage (so docker-compose self-documents the dev port) and `EXPOSE 80` in the `production` stage (so EB and Docker know the runtime port). Final image obviously listens on 80 because `production` is the last stage and it's what we target.

EB's host nginx doesn't see it that way. It scans **every** `EXPOSE` line in the Dockerfile, picks the **first** one (order in file, regardless of stage hierarchy), and reverse-proxies its public port 80 to that. Our deploy logs showed:

```
[WARN] Instance deployment found more than one exposed port in your Dockerfile, and used the first one.
[INFO] Instance deployment completed successfully.
```

ALB target health: 502. Container running fine, listening on 80. Host nginx trying to proxy to 3000 where nothing was listening. The container HEALTHCHECK kept passing because that talks directly to `http://localhost/healthz` inside the container.

Fix: drop the `EXPOSE 3000` from the `development` stage. docker-compose's `ports:` mapping gives you the dev port explicitly:

```yaml
services:
  frontend:
    build:
      context: ./frontend
      target: development
    ports:
      - "3000:3000"   # docker-compose maps host:container explicitly
```

The `EXPOSE` directive on a non-prod stage is cosmetic — Docker doesn't enforce it, your runtime tools (compose, kubernetes, EB) all override it. Drop it from anywhere except your final stage and you stop tripping EB's first-match scanner.

### 9. Your custom domain might be a Route 53 ALIAS to the ALB DNS, not to the EB CNAME — and `swap-environment-cnames` won't cut it over

This is the trap that turns a clean afternoon CNAME swap into an hour of forensic dig'ing. We assumed `mysticvedic.com` was a Route 53 ALIAS to `Frontendv2-env.eba-XXXX.us-east-1.elasticbeanstalk.com.` (the EB CNAME). That's the canonical "good" setup — the EB CNAME is what swaps, so a domain pointing at it inherits the swap automatically.

We checked. It wasn't.

```bash
aws route53 list-resource-record-sets --hosted-zone-id Z0123456789EXAMPLE \
    --query 'ResourceRecordSets[?Name==`mysticvedic.com.`]'
```

```json
{
  "Name": "mysticvedic.com.",
  "Type": "A",
  "AliasTarget": {
    "DNSName": "dualstack.awseb--awseb-xxxxxxxxxxxx-0000000000.us-east-1.elb.amazonaws.com.",
    "HostedZoneId": "Z35SXDOTRQ7X7K"
  }
}
```

The ALIAS points **directly at the old ALB's DNS**, not at the EB CNAME. The EB CNAME swap is a no-op for this domain — Route 53 keeps resolving to the old ALB until the old ALB is terminated, at which point the domain goes hard-down.

The fix is a Route 53 record update against the new env's ALB DNS:

```bash
NEW_ALB_NAME=$(aws elasticbeanstalk describe-environment-resources \
    --environment-name frontend-docker-env \
    --query 'EnvironmentResources.LoadBalancers[0].Name' --output text)

NEW_ALB=$(aws elbv2 describe-load-balancers --load-balancer-arns "$NEW_ALB_NAME" \
    --query 'LoadBalancers[0].{DNS:DNSName,Zone:CanonicalHostedZoneId}' --output json)

# DNSName like "awseb--AWSEB-XXXXXXXXXXXX-0000000000.us-east-1.elb.amazonaws.com"
# Prepend "dualstack." for the ALIAS to use IPv6 + IPv4
# HostedZoneId: us-east-1 ALB zone is Z35SXDOTRQ7X7K (region-specific; check $NEW_ALB.Zone)

cat > /tmp/cutover.json <<EOF
{
  "Comment": "Cut domain to new EB env",
  "Changes": [{
    "Action": "UPSERT",
    "ResourceRecordSet": {
      "Name": "mysticvedic.com.",
      "Type": "A",
      "AliasTarget": {
        "HostedZoneId": "Z35SXDOTRQ7X7K",
        "DNSName": "dualstack.awseb--AWSEB-XXXXXXXXXXXX-0000000000.us-east-1.elb.amazonaws.com.",
        "EvaluateTargetHealth": true
      }
    }
  }]
}
EOF

aws route53 change-resource-record-sets \
    --hosted-zone-id Z0123456789EXAMPLE \
    --change-batch file:///tmp/cutover.json
```

`EvaluateTargetHealth: true` matters. Without it, Route 53 will keep returning the new ALB even if the new env's ALB target group is failing — your customers see 502s for the entire DNS TTL. With it, Route 53 stops returning the ALIAS target if the ALB has no healthy targets, and (if you've configured failover ALIAS records) routes to a backup. We don't have a failover; we just have the health gate. It's still better than blind cutover.

One more piece, which we glossed over in the cutover section above: the new env starts with **only HTTP:80**. If your prod is HTTPS, the new ALB needs port 443 with the ACM cert *before* you flip DNS, or `https://yourdomain.com` returns connection-reset for however long it takes to add the listener. Fix once via `.ebextensions/02_https.config` (see the file inventory at the top); the listener and cert binding survive future deploys.

The full cutover sequence we ran:

```bash
# A. Add HTTPS:443 listener with ACM cert to new env
aws elasticbeanstalk update-environment --environment-name frontend-docker-env \
    --option-settings \
      "Namespace=aws:elbv2:listener:443,OptionName=Protocol,Value=HTTPS" \
      "Namespace=aws:elbv2:listener:443,OptionName=SSLCertificateArns,Value=$CERT_ARN" \
      "Namespace=aws:elbv2:listener:443,OptionName=ListenerEnabled,Value=true" \
      "Namespace=aws:elbv2:listener:443,OptionName=DefaultProcess,Value=default"

# B. Wait for env Ready and listener attached
aws elasticbeanstalk wait environment-updated --environment-names frontend-docker-env

# C. Verify HTTPS works against the new ALB directly (Host-header trick)
NEW_IP=$(dig +short $NEW_ALB_DNS | head -1)
curl --resolve mysticvedic.com:443:$NEW_IP https://mysticvedic.com/healthz
# → 200

# D. Update Route 53 ALIAS for both apex and www
aws route53 change-resource-record-sets --hosted-zone-id Z<zone> --change-batch file://cutover.json

# E. Wait for INSYNC
aws route53 wait resource-record-sets-changed --id /change/<id-from-D>

# F. Verify live
curl https://mysticvedic.com/healthz       # → 200
curl https://www.mysticvedic.com/healthz   # → 200

# G. Soak 24h, then terminate old env
aws elasticbeanstalk terminate-environment --environment-name Frontendv2-env
```

In our case A→F took about 7 minutes. Customers saw zero downtime because the old env stayed healthy throughout — the DNS just stopped resolving to it.

---

## What we don't use (and why)

- **`.elasticbeanstalk/config.yml`.** The `eb` CLI uses this. We use `aws-cli` directly, so this file doesn't exist in our repo. One less developer-only artifact in the tree.
- **`Dockerrun.aws.json`.** This was the v1 "deploy a pre-built image" pattern. With a `Dockerfile` in the bundle, EB builds locally on the instance. Pre-built images via ECR + `Dockerrun.aws.json` v3 is a perfectly good pattern at scale, but it adds an ECR repo, an IAM role on the instance to pull from ECR, and a CI pipeline. For a two-person team, in-instance build is simpler.
- **CodePipeline / CodeDeploy / CodeBuild.** GitHub Actions calling `aws elasticbeanstalk create-application-version + update-environment` covers our needs in 30 lines of YAML. We have one frontend, one backend, two envs each. CodePipeline starts to pay back when you have many services in many envs with many gates.

---

## Cost / impact

For a single t3.small + ALB + tiny S3 storage:

| Resource | $/month |
|---|---|
| t3.small (us-east-1, on-demand 24/7) | ~$15 |
| Application Load Balancer | ~$17 |
| S3 storage for source bundles | <$0.10 |
| Data transfer out (low for SPA: cache TTL 1y, gzipped ~100 KB) | ~$1 |

Total: ~$33/month for a production frontend that does CNAME-swap blue/green deploys.

If that's too much: switch to `EnvironmentType=SingleInstance` and you drop the ALB. Total drops to ~$16/month at the cost of a brief outage on every deploy. Fine for an internal tool, not fine for paying customers.

If you can absorb the architectural shift: drop EB entirely, ship the bundle to S3 + CloudFront, and you'll pay ~$0.50/month with global CDN performance. You give up the per-env nginx config and the EB consistency with your backend. We chose to keep them.

---

## Where we landed

Vedic AI's frontend (the codebase this article was extracted from) is a Vite + React + Tailwind SPA shipped to a Docker AL2023 EB env. The full set of files mentioned here is in [github.com/mobigaurav/Vedic-AI](https://github.com/mobigaurav/Vedic-AI) under `frontend/`. We migrated from the Node.js 20 platform after a deploy OOMed on `t3.micro` and locked the env for an hour. The new pattern has been steady-state since.

The whole migration — diagnose, write the new files, cut over, terminate the old env — was a single afternoon's work. The article is longer than the migration was.

---

## Try it

1. Copy the five files (`Dockerfile`, `nginx.conf`, `.ebextensions/01_environment.config`, `.ebextensions/02_https.config`, `.dockerignore`) into your repo. Replace the cert ARN in `02_https.config` with your own.
2. Locally: `docker build --target production -t myapp-frontend:local . && docker run -p 8080:80 myapp-frontend:local`. Confirm `/healthz` returns 200.
3. Save the deploy script as `scripts/deploy-frontend.sh` and run it. Wait three minutes for the first deploy.
4. Add a Route 53 ALIAS record from your custom domain to the EB CNAME.

Done. Future deploys are one command. Future platform changes are CNAME swaps. Future build memory pressure is not your problem because nothing about your deploy depends on the EC2 instance having enough RAM to compile TypeScript.

If you ship a Vite SPA on EB and want to compare configs, open an issue on the repo. Especially interested in hearing from anyone running multiple frontends on a single EB env via path-based ALB routing — that's the next consolidation we're considering.

---

*This piece is part of a series on shipping a production AI app to iOS, Android, and the web. The big-picture companion — [It's not "frontend + backend": the real production stack](/blog/the-real-production-stack) — walks through every one of the ~20 components a real app needs, with a layered pyramid diagram. The system design deep-dive — [a frontend-to-backend field guide](https://mobigaurav.medium.com/production-system-design-for-ai-apps-a-frontend-to-backend-architects-field-guide-203160bd4f13) — covers CAP, DB concurrency, rate limiting, and caching. Other posts cover [deploying the FastAPI backend to EB](/blog/fastapi-on-elastic-beanstalk), [building production RAG](https://mobigaurav.medium.com/building-a-real-time-rag-system-that-survives-production-traffic-e8f9946d39d0), and [shipping Siri shortcuts in React Native](https://mobigaurav.medium.com/one-config-to-rule-them-all-shipping-siri-shortcuts-in-a-react-native-app-without-losing-my-mind-d4892414af5d).*
