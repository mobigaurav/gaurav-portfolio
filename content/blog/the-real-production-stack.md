---
title: "It's Not \"Frontend + Backend\" — The Real Production Stack"
description: "A reality check for engineers, founders, and tech leads who think shipping a real product is two boxes on a whiteboard. Walking through every layer of a production AI app — domain registration to push notifications to cost optimization — using a real shipped system as the worked example."
date: "2026-06-23"
category: "Engineering"
app: "vedic-ai"
tags: ["Architecture", "AWS", "DevOps"]
---

## TL;DR

Open any "build a SaaS in a weekend" tutorial and you'll see the same picture: a **frontend** box, a **backend** box, an arrow between them. Maybe a third box labeled "DB". That's not a system. That's the *interior* of one room in a house, and people keep mistaking it for the whole house.

A real production app is about **20 distinct components** working together. Most of them don't generate features. They generate *survivability* — the ability to take a paying user's money, send them a receipt, deliver the product reliably from a phone in Bangalore and a laptop in São Paulo, recover when something breaks, and not lose your nights to ops.

The skill of "full-stack engineer" is not "I can write React and Express". It is **knowing which 20 components are required, what each one costs, and how they fail**. This article is a guided tour of the full stack — every layer, what it does, what it costs, what bites you, drawn from shipping a multi-platform AI app (Vedic AI: web + iOS + Android, RAG, IAP, push, widgets, Siri shortcuts) live to production on AWS.

If you skim, take this:

1. Frontend + backend is **2 of ~20** components. The other 18 are the difference between "demo" and "product".
2. Every component has a **monthly cost** and an **operational cost** (your time). Both compound.
3. Most production incidents come from the layers you haven't thought about — DNS, certificates, email deliverability, rate limits, webhook retries — not from your business logic.
4. The pyramid below is **the right mental model**. The top is what users see. Everything beneath is what makes the top work.

---

## The pyramid

Beginners draw this:

```
         ┌────────────┐
         │  FRONTEND  │
         └─────┬──────┘
               │
         ┌─────▼──────┐
         │  BACKEND   │
         └─────┬──────┘
               │
         ┌─────▼──────┐
         │  DATABASE  │
         └────────────┘
```

Three boxes. Done. Ship it.

This is what production actually looks like:

```
                                  ┌────────────────┐
                                  │  USER (mobile  │  ← The 1% they see
                                  │  + web + tab)  │
                                  └───────┬────────┘
                                          │
                              ╔═══════════╧════════════╗
                              ║   PRODUCT EXPERIENCE   ║   ← LAYER 1
                              ║   React / RN / SwiftUI ║      (UI, state,
                              ║   navigation, design   ║       offline,
                              ║   system, animations,  ║       routing)
                              ║   accessibility,       ║
                              ║   localization         ║
                              ╚═══════════╤════════════╝
                                          │
                          ╔═══════════════╧═══════════════╗
                          ║      CLIENT CAPABILITIES      ║   ← LAYER 2
                          ║  Auth state, API client,      ║      (anything
                          ║  cache, push tokens, IAP,     ║       running
                          ║  deep links, widgets, Siri    ║       on the
                          ║  shortcuts, biometric auth    ║       device)
                          ╚═══════════════╤═══════════════╝
                                          │
                      ╔═══════════════════╧═══════════════════╗
                      ║         NETWORK & EDGE                ║  ← LAYER 3
                      ║  Domain (Namecheap/GoDaddy)           ║     (the
                      ║  DNS (Route 53)                       ║      pipes
                      ║  TLS certs (ACM / Let's Encrypt)      ║      that
                      ║  CDN (CloudFront / Cloudflare)        ║      get
                      ║  WAF / DDoS / bot mgmt                ║      bytes
                      ║  Load balancer (ALB / NLB)            ║      across)
                      ╚═══════════════════╤═══════════════════╝
                                          │
                  ╔═══════════════════════╧═══════════════════════╗
                  ║              APPLICATION LAYER                ║ ← LAYER 4
                  ║  API server (FastAPI / Express / Rails)       ║   (your
                  ║  Auth (JWT / sessions / OAuth)                ║    code)
                  ║  Background workers (Celery / SQS)            ║
                  ║  Scheduled jobs (cron / EventBridge)          ║
                  ║  Webhooks in/out (Stripe / RevenueCat)        ║
                  ║  Rate limiting, idempotency, validation       ║
                  ╚═══════════════════════╤═══════════════════════╝
                                          │
              ╔═══════════════════════════╧═══════════════════════════╗
              ║                   DATA LAYER                           ║ ← LAYER 5
              ║  Primary DB (Postgres / MySQL / Mongo / DynamoDB)      ║   (state)
              ║  Cache (Redis / Memcached / ElastiCache)               ║
              ║  Vector DB (Pinecone / pgvector / Weaviate)            ║
              ║  Object storage (S3 / R2)                              ║
              ║  Search (Elasticsearch / OpenSearch / Algolia)         ║
              ║  Read replicas, backups, point-in-time restore         ║
              ╚═══════════════════════════╤═══════════════════════════╝
                                          │
        ╔═════════════════════════════════╧═════════════════════════════════╗
        ║                       AI / EXTERNAL SERVICES                       ║ ← LAYER 6
        ║  LLM (OpenAI / Anthropic / local)                                  ║   (you
        ║  Embeddings (OpenAI / Cohere / Sentence-Transformers)              ║    don't
        ║  Vector retrieval (Pinecone)                                       ║    own
        ║  Speech-to-text / TTS / image gen                                  ║    these)
        ║  Payments (Stripe / RevenueCat / Apple / Google billing)           ║
        ║  Email (SES / SendGrid / Postmark)                                 ║
        ║  Push (APNs / FCM / OneSignal)                                     ║
        ║  SMS (Twilio)                                                      ║
        ║  Geocoding (Mapbox / Nominatim / Google)                           ║
        ╚═════════════════════════════════╤═════════════════════════════════╝
                                          │
    ╔═════════════════════════════════════╧═════════════════════════════════════╗
    ║                            INFRASTRUCTURE                                  ║ ← LAYER 7
    ║  VPC (CIDR, subnets, NAT, IGW), security groups, IAM, KMS                  ║    (AWS,
    ║  Compute (EC2 / EB / ECS / Lambda / Fargate / Kubernetes)                  ║     GCP,
    ║  Container registry (ECR / GHCR / Docker Hub)                              ║     bare
    ║  Storage (EBS, S3, EFS), DNS (Route 53), Mail (SES)                        ║     metal)
    ╚═════════════════════════════════════╤═════════════════════════════════════╝
                                          │
  ╔═══════════════════════════════════════╧═══════════════════════════════════════╗
  ║                       OBSERVABILITY & OPERATIONS                                ║ ← LAYER 8
  ║  Logs (CloudWatch / Datadog / Loki)                                            ║    (the
  ║  Metrics (CloudWatch / Prometheus / Grafana)                                   ║     part
  ║  Errors (Sentry / Bugsnag)                                                     ║     that
  ║  Traces (OpenTelemetry / Datadog APM / X-Ray)                                  ║     keeps
  ║  Product analytics (PostHog / Amplitude / Mixpanel)                            ║     you
  ║  Crash reporting (Crashlytics / Sentry)                                        ║     sane)
  ║  Alerts (PagerDuty / Opsgenie)                                                 ║
  ║  Status page (Statuspage.io / Atlassian)                                       ║
  ║  Cost monitoring (AWS Cost Explorer / Vantage)                                 ║
  ╚═══════════════════════════════════════╤═══════════════════════════════════════╝
                                          │
╔═════════════════════════════════════════╧═════════════════════════════════════════╗
║                        DEVELOPMENT & DELIVERY                                       ║ ← LAYER 9
║  Source control (GitHub / GitLab)                                                  ║    (how
║  CI (GitHub Actions / CircleCI)                                                    ║     code
║  CD (EB deploy / ECS deploy / ArgoCD / Spinnaker)                                  ║     gets
║  Tests (unit / integration / e2e / contract / load)                                ║     to
║  Code review, branch protection, signed commits                                    ║     prod)
║  Secrets management (Secrets Manager / Vault / Doppler)                            ║
║  Feature flags (LaunchDarkly / Unleash / homemade)                                 ║
║  App-store delivery (TestFlight / Play Console / EAS)                              ║
╚═════════════════════════════════════════╤═════════════════════════════════════════╝
                                          │
              ╔═══════════════════════════╧═══════════════════════════╗
              ║              GOVERNANCE & SAFETY                       ║ ← LAYER 10
              ║  Privacy policy, ToS, GDPR/CCPA/COPPA                  ║    (the
              ║  Cookie banner, data deletion, DSAR                    ║     boring
              ║  PCI-DSS scope (don't take it on)                      ║     stuff
              ║  SOC 2 (when enterprise asks)                          ║     that
              ║  Backup retention, RPO/RTO                             ║     keeps
              ║  Disaster recovery plan                                ║     you
              ║  Incident response runbook                             ║     legal)
              ╚════════════════════════════════════════════════════════╝
```

**Ten layers. ~70 named components.** And this isn't an enterprise system — it's a small AI app run by one engineer.

The proportion of code you write that lives in **Layer 1 + Layer 4** (frontend product code + your API endpoints) is, in my experience, ~30%. The other 70% is configuration, glue, infrastructure-as-code, dashboards, alerting, retry logic, fallbacks, migrations, CI scripts, build configs, and the occasional 3 AM root-cause investigation.

That's the truth that the "frontend + backend" picture hides.

---

## Walking the layers, one by one

For each layer, I'll describe what it does, what it costs (real $/month for our scale), what bites you, and the minimum viable choice for a small team. This is opinionated; treat it as a starting line, not a finish line.

### Layer 0 — Domain & branding (the part nobody includes in a tutorial)

You can't have a product without an address. Before you write a single line of code, you need:

- **A domain name.** Buy it from Namecheap, Cloudflare Registrar, or Porkbun. (Avoid GoDaddy unless you enjoy upsells.) Cost: **$10–$15/year for a `.com`**. Ours: `mysticvedic.com`.
- **A brand**: name, logo, color palette, font. You don't need a designer; you need a [Figma file](https://figma.com) and an evening. Free.
- **Email accounts** at the domain. Google Workspace ($6/user/month) or Cloudflare Email Routing (free, forwards only).
- **Trademark check.** Before naming, search USPTO, EUIPO, IP India. A cease-and-desist 18 months in is *expensive*.

The domain name is the longest-lived decision in the entire stack. Code can be rewritten; databases can be migrated; domains are forever (or you eat the cost of rebranding).

**Hidden trap**: WHOIS privacy. Without it, your home address is public. Most registrars include it free now; verify before paying. Also: enable two-factor on your registrar account, because the most catastrophic loss in this entire stack is **losing control of the domain**. There's no "reset password" for a registrar that's been social-engineered.

### Layer 0.5 — DNS (the address book of the internet)

Once you own a domain, you decide who answers `who is mysticvedic.com?` This is DNS. Choices:

- **Use the registrar's DNS** (Namecheap, Cloudflare). Fine for static sites.
- **Use AWS Route 53.** Required if you want ALIAS records pointing at AWS resources (which is the only sane way to point a domain at an Elastic Load Balancer — see [the frontend EB deploy article](/blog/react-spa-on-elastic-beanstalk) for war stories on this). Cost: **$0.50/month per hosted zone + $0.40 per million queries**. We pay $1–$2/month for both prod domains.

Records you'll set up:

- **`A` or `ALIAS`** for the root (`mysticvedic.com`) → ALB.
- **`CNAME`** for `www.mysticvedic.com` → root.
- **`CNAME`** for `api.mysticvedic.com` → backend ALB.
- **`MX`** records pointing at your email provider (Google Workspace, SES).
- **`TXT`** for SPF, DKIM, DMARC — without these, your email goes to spam, period.
- **`TXT`** for domain verification (Google Search Console, Cloudflare, Apple App Site Association in some setups).
- **`CAA`** locking certificate issuance to specific CAs (e.g., `0 issue "amazon.com"`).

**Hidden trap**: TTLs. Set them to 60 seconds *before* a planned cutover, then bump back up. A 24-hour TTL means a 24-hour rollback window; a 60-second TTL means everyone gets the new answer in a minute. We learned this the hard way migrating the frontend ALB.

### Layer 1 — TLS / certificates

Browsers don't load HTTP anymore. iOS App Transport Security blocks plain HTTP. You need TLS certificates.

- **AWS Certificate Manager (ACM)**: free, auto-renews, only works with AWS load balancers / CloudFront. Use this if you're on AWS.
- **Let's Encrypt + certbot**: free, but you have to renew via cron / sidecar. Use this on bare metal or non-AWS clouds.
- **Cloudflare**: free, terminates TLS at the edge, your origin can be HTTP if it's only reachable from Cloudflare.

Cost: **$0** in all cases.

**Hidden traps**:

- **Wildcard vs SAN**. A wildcard cert (`*.mysticvedic.com`) covers all subdomains. A SAN cert lists subdomains explicitly. ACM handles both; pick the smallest set you actually need.
- **Mobile pinning**. If you certificate-pin in your iOS/Android app and rotate certs, the app breaks for everyone with the old binary. Don't pin unless you have a release process to coordinate.
- **The 90-day wall**. Let's Encrypt certs expire in 90 days. Forgetting to automate renewal = production outage. ACM renews silently; that's the value.
- **HSTS**. Once you set `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`, browsers will *refuse* HTTP for a year, even if you take the cert down. Powerful and irreversible — set it carefully.

### Layer 2 — CDN & WAF

A CDN caches your static assets (JS, CSS, images) at edge locations close to users. A WAF (Web Application Firewall) blocks common attacks (SQL injection, XSS, bot scrapers).

- **CloudFront** (AWS): integrates with ALB and S3. **~$0.085/GB out** for the first 10 TB. For our traffic, **~$5–$10/month**.
- **Cloudflare**: free tier is generous, and the WAF/DDoS protection is excellent. **$0** for most small apps.
- **AWS WAF**: $5/month per web ACL + $1 per rule + $0.60/million requests. Easily $20–$50/month if you turn on managed rules.

We currently don't run a CDN — our traffic doesn't justify it. But the architecture is CDN-ready: assets are content-hashed, `Cache-Control: max-age=31536000, immutable` is set, the HTML doc has `no-cache, must-revalidate`. Adding CloudFront is a one-day project when traffic justifies the cost.

**Hidden trap**: cache poisoning. If your CDN caches `/api/v1/users/me` because you forgot a `Cache-Control` header, every user gets the first user's response. Set `Cache-Control: private, no-store` on every authenticated endpoint.

### Layer 3 — Load balancer

A load balancer distributes traffic across your application instances. Choices:

- **ALB (Application Load Balancer)**: HTTP/HTTPS, host- and path-based routing, integrates with WAF, ACM, EB. **~$22/month + $0.008/LCU-hour**. Our two ALBs cost **~$50/month combined**.
- **NLB (Network Load Balancer)**: layer 4 (TCP/UDP), faster, useful for non-HTTP protocols.
- **CloudFront**: can be a load balancer too if your origins are S3 + ALB.
- **Nginx on a single VM**: $5/month, but you're a single VM away from a 503.

ALBs are the right answer for HTTP services that need TLS termination, header rewriting, and health checks. Set:

- **HTTPS:443 listener** with ACM cert (HTTP:80 → 301 redirect).
- **Target group** with health check on `/healthz` (every 15s, 2 healthy threshold, 5 unhealthy).
- **Idle timeout**: 60s default, bump to 120s if you have streaming endpoints.
- **Deregistration delay**: 30s default, bump to 60s if your requests can run that long, so deploys drain in-flight traffic.
- **Stickiness**: only if your app stores per-instance session state (it shouldn't; it's a smell).

**Hidden trap**: 504 Gateway Timeout from the ALB. The ALB will return 504 if the target doesn't respond within the idle timeout *or* if the target connection is silently dropped. The fix: matching idle timeout (or higher) on uvicorn / nginx, and explicit `keepalive_timeout` in your application server.

### Layer 4 — Compute platform

Where your code actually runs. Options:

- **AWS Elastic Beanstalk (Docker on AL2023)**: managed PaaS over EC2. We use this. **~$30/month for a t3.small + ALB**. [The deploy articles](/blog/fastapi-on-elastic-beanstalk) cover this in detail.
- **AWS ECS / Fargate**: containerized, more flexible than EB, more knobs to turn. ~$30–$60/month for similar workloads.
- **AWS Lambda**: serverless. $0 idle, scales to zero. Great for webhooks, bad for long requests or cold-start-sensitive endpoints.
- **AWS App Runner**: managed container service, simpler than ECS. Good middle ground.
- **AWS EKS / Kubernetes**: $73/month control plane minimum, plus nodes. Right answer for >5 services or a platform team. Wrong answer for solo founders.
- **DigitalOcean / Hetzner / Fly.io**: cheaper, less integrated. Great for small teams that don't need AWS-specific services.
- **Vercel / Netlify**: ideal for frontend SPAs and Next.js. We use Cloudflare-ish patterns instead, but Vercel is the path of least resistance.

For backend: **Elastic Beanstalk Docker** for our complexity. For frontend: **Elastic Beanstalk Docker with multi-stage build to nginx-served static**. Why not S3+CloudFront for the frontend? We did try it; the deploy parity with the backend (same EB, same CI matrix, same env vars pattern) was worth the small cost.

**Hidden traps**: instance sizing (t3.small is fine until it isn't — RAM goes first because Python loves to eat it), ASG auto-scaling (set up scale-up faster than scale-down to avoid flap), and EB platform updates (you *will* be forced into a major platform upgrade every 18 months; budget for it).

### Layer 5 — Database (SQL vs NoSQL — the eternal religious war)

Pick a database. Most production apps need exactly one primary database; everything else is a cache or a derived store.

**SQL options (we picked Postgres)**:

- **PostgreSQL**: the right answer for ~95% of apps. ACID, foreign keys, JSON columns, full-text search, partial indexes, materialized views, listen/notify, pgvector for embeddings. Boring. Reliable. **AWS RDS Postgres Multi-AZ db.t4g.micro: ~$30/month**.
- **MySQL / MariaDB**: also fine. Slightly simpler, slightly fewer features. Pick Postgres unless your team has strong MySQL muscle memory.
- **SQLite**: yes, in production. For solo apps with low write concurrency, SQLite via Litestream is shockingly viable. **$0**.

**NoSQL options (when SQL hurts)**:

- **DynamoDB**: AWS-native, auto-scaling, fast. Right for workloads with predictable single-key access patterns. **Wrong** if you need ad-hoc queries.
- **MongoDB**: fine for document-shaped data. The tradeoff is poor support for transactions across documents.
- **Redis as primary**: don't. Use it as a cache.

**The decision rule**: if you can describe your data as "users have many orders, each order has many line items, line items reference products" — use SQL. If you can describe it as "I get a key, I want a value, that's it" — DynamoDB or Redis.

We picked Postgres because Vedic AI has *strong* relational semantics: users have subscriptions, subscriptions have payment events, users have birth charts, charts have many grahas, sadhana logs reference verses, verses belong to chapters belong to books. None of this is naturally a document or a key-value store.

**Hidden traps**: connection pooling (use PgBouncer or RDS Proxy if you have > 100 connections), backups (RDS automated backups are great; configure point-in-time restore window), and migrations (forward-compatible, always — see [the backend deploy article](/blog/fastapi-on-elastic-beanstalk) for the full rules).

### Layer 6 — Cache

You will need a cache. Even at small scale, the difference between a 200ms response (DB hit) and a 5ms response (cache hit) is the difference between "snappy" and "loading...". Choices:

- **Redis** (ElastiCache): ~$13/month for cache.t4g.micro. Pub/sub, rate-limit counters, queues, atomic ops. We use it for: rate-limit counters, geocoding cache, RAG result cache, feature flag cache.
- **Memcached** (ElastiCache): cheaper, simpler, no persistence. Use Redis instead; the price gap is rounding.
- **In-process cache** (`functools.lru_cache`): free, but doesn't survive across instances. Only for static data.

**The pattern that pays back**: version every cache key (`geocode:v1:mumbai:5`). Bumping the version on a deploy invalidates the cache; you don't need to flush manually.

We covered the full caching stack in [the system design field guide](https://mobigaurav.medium.com/production-system-design-for-ai-apps-a-frontend-to-backend-architects-field-guide-203160bd4f13). Short version: **9 cache layers** between the user and the origin, and you should know exactly where each request is served from.

### Layer 7 — Vector store + AI (the AI part of "AI app")

For RAG and similarity search:

- **Pinecone**: managed vector DB. Starter pod: **~$70/month**. We use this.
- **pgvector**: Postgres extension. **$0 incremental** if you're already on Postgres. Fine up to ~1M vectors.
- **Weaviate / Qdrant / Milvus**: self-hosted alternatives. Free + EC2 cost.

For LLMs:

- **OpenAI**: $0.15–$60 per 1M tokens depending on model. Pay-per-use; **~$30/month for our traffic**.
- **Anthropic Claude**: similar pricing, often better for long context.
- **Local LLMs** (Llama / Mistral / Qwen): free, but require GPU instances ($0.50–$2/hour for serviceable inference).

For embeddings: **OpenAI `text-embedding-3-small`** at $0.02/1M tokens covers 99% of needs. Budget rounding-error money.

**Hidden traps**:

- **Token costs explode silently** if you don't monitor. Set per-user budgets at the application layer.
- **Rate limits** vary by model and tier; one OpenAI 429 cascades into 50 user errors if you don't have retry logic.
- **Privacy**: most AI providers say they don't train on API data, but read the terms quarterly. The legal landscape is moving.

### Layer 8 — Email & SMTP (the part everyone forgets)

You will need to send email. Verification, password reset, receipts, marketing, transactional notifications. You will *not* run your own SMTP server.

- **AWS SES**: $0.10 per 1000 emails. The cheapest. Requires DKIM/SPF/DMARC setup. Initial sandbox limits (200 emails/day) until you verify production access.
- **SendGrid**: free up to 100/day, then ~$20/month for 50K. We use this.
- **Postmark**: $15/month for 10K. The best for transactional (best inbox placement). Worth it for password resets that *must* arrive.
- **Resend**: newer, developer-friendly, similar pricing to Postmark.

The infrastructure side of email:

- **MX records** at your domain pointing at the sending domain.
- **SPF**: `v=spf1 include:_spf.google.com include:sendgrid.net -all` — tells receivers which servers can send for you.
- **DKIM**: cryptographic signature on outgoing email. Each provider gives you a TXT record to add.
- **DMARC**: `v=DMARC1; p=quarantine; rua=mailto:dmarc@mysticvedic.com` — tells receivers what to do with mail that fails SPF/DKIM and where to send reports.
- **Reverse DNS**: matters for self-hosted SMTP. Don't self-host.

**Hidden trap**: deliverability. Without DKIM + SPF + DMARC, your emails go to spam. Most "users not getting emails" tickets are misconfigured DNS, not application bugs. Also: warm up new sending domains slowly — sending 10K emails on day one from a fresh domain is the fastest way to a permanent block.

### Layer 9 — Push notifications

Mobile apps need push.

- **Apple Push Notification service (APNs)**: free, requires APNs key + certificate from Apple Developer console.
- **Firebase Cloud Messaging (FCM)**: free, requires GCP project + service account.
- **OneSignal / Pusher Beams**: managed wrappers over APNs/FCM. Free tier generous, $9/month and up paid.

Direct integration is a few hours of work and zero ongoing cost. We use APNs/FCM directly. The complexity is in the *server side*: storing device tokens, handling token rotation (tokens change on app reinstall), batching, retrying, observability ("how many notifications opened?"), and quiet hours.

**Hidden traps**:

- **Token churn**: ~5% of tokens go stale every month. Clean up `Unregistered` errors immediately or you'll waste API budget.
- **Silent push** (`content-available: 1`) for mobile background refresh has different rate limits and delivery guarantees than user-facing push.
- **Localization**: server must localize the notification body per device locale; the app store reviewers test this.

### Layer 10 — Payments (the part that pays for everything else)

If you're charging money:

- **Stripe** (web): the gold standard. 2.9% + $0.30 per transaction. **No fixed cost**.
- **Apple in-app purchase** (iOS): mandatory for digital goods on iOS. **Apple takes 15–30%**.
- **Google Play billing** (Android): mandatory for digital goods on Android. **Google takes 15–30%**.
- **RevenueCat**: a layer over Apple/Google IAP that gives you cross-platform subscription state and webhooks. **Free up to $10K MTR; 1% of MTR above**. We use this.

Payment integration is **the single most error-prone area** of any product. Webhooks retry; users double-click; networks fail mid-charge; subscriptions get refunded; users churn and reactivate. Idempotency is mandatory (we covered this in [the system design article](https://mobigaurav.medium.com/production-system-design-for-ai-apps-a-frontend-to-backend-architects-field-guide-203160bd4f13)). Testing is mandatory in sandbox; production-like-test mode is mandatory before going live.

**Hidden traps**:

- **Apple's review process** for IAP is slow and pedantic. Submit IAP products *first*, then submit your binary. They'll reject if not.
- **EU VAT, US sales tax**: Stripe Tax handles it for ~0.4% extra. For non-trivial revenue, this is non-optional.
- **Refund flows**: be ready for them. They will happen.
- **Currency display**: don't show "$" to users in India. Use `Intl.NumberFormat` and currency from the user's locale.

### Layer 11 — Observability & monitoring

I covered this in [the system design field guide](https://mobigaurav.medium.com/production-system-design-for-ai-apps-a-frontend-to-backend-architects-field-guide-203160bd4f13). Quick summary:

- **Sentry** (errors): $26/month for our scale, free tier generous.
- **PostHog** (web product analytics): free tier covers us.
- **Amplitude** (mobile product analytics): free tier covers us.
- **CloudWatch Logs** (infra): free 5GB/month, then $0.50/GB.
- **CloudWatch Metrics** (infra): free 10 metrics, then $0.30/metric/month.
- **EB enhanced health**: free, included.

Two non-obvious investments that pay back enormously:

1. **Structured logging** with `request_id`, `user_id`, `endpoint`, `latency_ms` on every line. Searchable in Logs Insights; transforms a "find this user's session" task from 30 minutes to 30 seconds.
2. **Deploy markers** in PostHog and Sentry. When a chart spikes, the deploy line tells you whose problem it is.

The thing we explicitly skip: **distributed tracing (OpenTelemetry)**. Right answer at >10 services. Overkill at our scale. Don't pay the operational tax until the data tells you to.

### Layer 12 — CI/CD

How code gets to production:

- **GitHub Actions** (CI): free 2000 minutes/month for private repos. We use this.
- **CircleCI / GitLab CI**: alternatives with similar costs.
- **EB deploy** (CD): free, runs from GitHub Actions.
- **App-store delivery**:
  - **TestFlight** (iOS): free, distributed via App Store Connect.
  - **Play Console internal testing** (Android): free.
  - **EAS** (Expo): $19/month per org for hosted builds; alternative to running your own Mac mini for iOS builds.

The CI pipeline you should have on day one:

```
PR opened
  ├─ lint
  ├─ type-check
  ├─ unit tests
  └─ docker build (no push)

Merge to main
  ├─ lint, type-check, tests
  ├─ docker build + push to GHCR
  ├─ deploy to staging
  ├─ smoke test against staging
  └─ deploy to prod (or block on manual approval)
```

Our pipeline is in `.github/workflows/ci-cd.yml`; the [frontend deploy article](/blog/react-spa-on-elastic-beanstalk) walks through it line-by-line.

**Hidden traps**:

- **Secrets in CI**: never echo them. Use repository secrets, never commit. Rotate after every employee transition.
- **Cache mismatches**: `npm ci` vs `npm install`, `pip install --no-deps` vs full resolve — these have caused us hours of "works on my machine" pain. Lock the resolution.
- **Long pipelines**: > 15 minutes is a productivity killer. Parallelize, cache, split unit and integration tests.

### Layer 13 — Frontend (web)

Stack:

- **Vite + React 18 + TypeScript**: fast HMR, sane defaults, smaller than Next.js when SSR isn't needed.
- **Redux Toolkit + RTK Query**: server state management.
- **Tailwind CSS**: utility-first styling.
- **React Router**: routing.
- **PostHog**: analytics + session replay.
- **Sentry**: errors.

Deployed as a multi-stage Docker container (build with Node, serve with nginx) on Elastic Beanstalk. See [the frontend EB deploy article](/blog/react-spa-on-elastic-beanstalk).

The non-obvious decisions:

- **No SSR**. SPA loads in ~80KB gz first paint. SEO comes from a separate static-generated marketing site if needed. The app itself is behind login; SSR is wasted complexity.
- **Code splitting per route**. Birth chart bundle (~120KB) is lazy-loaded only for users on `/birth-chart`.
- **Content-hashed assets** with year-long cache. The HTML doc has no-cache; everything else is immutable.
- **Environment variables baked at build time**. `VITE_API_URL=https://api.mysticvedic.com` is in the JS bundle. You can't change it without rebuilding. That's a feature for security; a tradeoff for flexibility.

### Layer 14 — Mobile (React Native + native bridges)

Stack:

- **React Native 0.74**: cross-platform, JS-driven UI on top of native widgets.
- **Same RTK Query + design tokens** as web, where it makes sense.
- **Native modules** for the things that don't translate: Siri Shortcuts (iOS), home-screen widgets (iOS), App Action Button (iOS), Quick Actions (Android), RevenueCat for IAP, biometric auth, push notifications.
- **Amplitude** for product analytics.
- **Crashlytics / Sentry** for crash reporting.

Mobile is, structurally, a *separate product* from the web app. Same business logic, same backend, *different* user expectations:

- **Offline must work**. Web users can refresh; mobile users on the subway cannot. We persist RTK Query cache via redux-persist and queue mutations for replay.
- **Push notifications are central**. Web push exists but doesn't drive engagement; mobile push does.
- **App store reviews are public**. One bad bug review can take a week to recover from.
- **Updates are slow**. Web hot-fixes ship in 5 minutes; iOS releases take 24–48 hours of review.

The minimum viable mobile stack: **React Native + Expo (or bare RN) + RevenueCat for IAP + Sentry for crashes + one of FCM/APNs for push + EAS for builds**. We run bare RN because we need deep native (widgets, App Intents) that Expo doesn't fully expose, but Expo is the right answer for ~80% of teams.

[The cross-platform shortcuts article](https://mobigaurav.medium.com/one-config-to-rule-them-all-shipping-siri-shortcuts-in-a-react-native-app-without-losing-my-mind-d4892414af5d) covers the native side in depth.

### Layer 15 — Governance, privacy, legal

Boring. Mandatory.

- **Privacy policy**. Termly or Iubenda generate one for $10–$15/month. Lawyers do better; lawyers cost $1000+. Start with the generated version, swap to lawyer-reviewed when revenue justifies.
- **Terms of service**. Same.
- **GDPR / CCPA / COPPA compliance**. If you collect any PII from EU/CA/US users, this matters. Cookie banner on the web; data deletion endpoint on the backend; DSAR (Data Subject Access Request) flow for "give me all my data".
- **App store privacy nutrition labels**: required for iOS / Android submissions. Be honest; Apple and Google check.
- **PCI-DSS scope**. *Don't* take credit cards directly. Always use Stripe / RevenueCat tokenization. PCI scope is a tax you don't want to pay.
- **Backup / DR**. RPO (Recovery Point Objective: how much data can you lose?) and RTO (Recovery Time Objective: how long to be back up?). RDS automated backups give us 5-minute RPO and ~30-minute RTO. Document this somewhere.
- **Incident response runbook**: who gets paged, what's the first command they run, where's the war-room channel. Cheap to write, expensive to be without.

### Layer 16 — Cost optimization

The default is to over-pay for AWS. The discipline is to monitor and prune.

- **AWS Cost Explorer**: free, built in, look at it weekly. Sort by service.
- **Vantage / Cloudability**: paid alternatives with better viz; useful at >$5K/month spend.
- **AWS Budgets**: free, sends an email when you exceed a threshold. Set one for every service.

Concrete saves we've made:

- **t3.small → t4g.micro** for backend: $30/month → $13/month. ARM instances are 20% cheaper and equivalent perf for our workload.
- **Single-AZ RDS in dev** ($15) vs **Multi-AZ in prod** ($30). Same data, different durability tier.
- **Reserved Instances**: 40% discount for 1-year commit. We don't use them yet because we're iterating on instance sizes; the rule is "RIs after the third month of stable infra."
- **S3 Intelligent-Tiering**: automatically moves cold objects to cheaper storage classes. $0 effort, ~30% saving on long-tail data.
- **CloudWatch Logs retention**: default is "forever". Set to 30 days unless legally required otherwise.

Our **total infrastructure cost: ~$220/month** for a real shipped product across web + iOS + Android, including AI usage. The single biggest line item is Pinecone ($70). Compute is a rounding error compared to managed services and AI APIs. Plan accordingly.

---

## What it actually feels like to operate this

A normal day:

- **6 AM**: PostHog flags an unusual error rate on the iOS app. Sentry confirms it's a single bug — a new device locale (Catalan) triggers a date-formatting crash. Issue created, fix in 20 minutes, TestFlight build queued. Real users affected: 3.
- **10 AM**: deploy goes out. CI runs 4 minutes; EB deploy runs 6 minutes; smoke tests pass. Backend stays at green. Twelve users hit the new version in the first 15 minutes.
- **2 PM**: AWS sends a cost-anomaly email — Pinecone usage doubled overnight. Investigation: a new ingestion script ran in a loop and re-indexed everything. Fixed in code; refunded $11 from Pinecone (their support is great).
- **5 PM**: customer email — "I can't log in." Searched logs by their email, found the request, saw a 401 from `/auth/login`. Their password was correct; their email had a trailing space. Fixed the input sanitization, deployed, replied to the customer in 11 minutes.
- **9 PM**: Stripe webhook delivers a "subscription cancelled" event. Idempotent handler processes it once even though Stripe retried 4 times. User's account downgrades silently in the background. They'll find out tomorrow when the premium feature gates kick in. Their decision; our system did its job.

This isn't a glamorous day. It's a *normal* day. The work is mostly invisible — small adjustments at every layer, observability catching issues before users do, infrastructure quietly absorbing variance. None of this happens with "frontend + backend".

---

## What to do if you're starting today

A roadmap for someone shipping their first production product:

**Week 1**:
- Buy domain. Set up DNS at Cloudflare or Route 53.
- Set up GitHub repo, basic CI (lint + test).
- Write a hello-world frontend (Vite + React) and backend (FastAPI / Express).
- Sign up for a managed Postgres (Supabase, Neon, RDS).
- Get auth working (email/password + JWT, or use Clerk/Auth0).

**Week 2**:
- Deploy frontend somewhere (Vercel, Netlify, or EB).
- Deploy backend somewhere (EB, Fly.io, Railway).
- Wire up TLS (free via your platform).
- Add Sentry on both sides.
- Add basic observability: structured logs with `request_id`.

**Week 3**:
- Set up email (SendGrid + DKIM/SPF/DMARC).
- Set up payments (Stripe Checkout for the simplest flow).
- Add rate limiting (even a primitive in-memory one is better than nothing).
- Write a privacy policy. Get terms generated.

**Week 4**:
- Ship to ~10 friendly users.
- Watch logs. Watch Sentry. Watch costs.
- Fix the first 5 surprises (there are always 5).

**Month 2+**:
- Add caching where the data tells you to (find slow endpoints first).
- Add real product analytics (PostHog / Amplitude).
- Build the mobile app if you need one (React Native + RevenueCat).
- Start thinking about CDN, WAF, multi-AZ, backups.

The temptation is to build "the right" infrastructure first. The right infrastructure is the *minimum* infrastructure that supports the next 10× of users. Everything past that is optimization for traffic you don't have.

---

## What "full-stack engineer" actually means

A full-stack engineer is not someone who can write React and Express. That's a *junior* full-stack engineer.

A senior full-stack engineer is someone who, given a 10-line user requirement ("users should be able to upgrade to premium"), can:

1. Identify the **product** changes (paywall UI, success state, restore purchases).
2. Identify the **API** changes (subscription endpoint, webhook handler, premium-gate decorator).
3. Identify the **data** changes (subscription_tier column, payment_events table, migration plan).
4. Identify the **integration** changes (Stripe + RevenueCat config, webhook secrets, sandbox testing).
5. Identify the **infrastructure** changes (env vars in EB, secret rotation, logs).
6. Identify the **observability** changes (track `subscription_started` event, alert on webhook failure rate).
7. Identify the **legal** changes (terms of service updated for subscription, refund policy).
8. Identify the **release** changes (TestFlight, Play Console, web blue/green, rollback plan).
9. **Estimate the cost** in $/month and the cost in operational complexity.
10. **Decide what not to build** to keep the first version shippable.

That's 10 layers of context, executed in service of one user-visible feature. A senior engineer brings that context into the room before they touch a keyboard. That's the multiplier.

---

## The summary diagram, simpler

If the pyramid above is too detailed, the simpler version:

```
What users see:                          1 layer  (Layer 1: UI)
What you write:                          ~3 layers (1, 2, 4)
What ops people care about:              ~7 layers (3, 5, 7-12)
What lawyers/finance care about:         ~3 layers (10, 15, 16)
What can take you down at 3 AM:          ALL OF THEM
```

The full-stack discipline is **knowing which layer is failing when something breaks**, and being able to look at the right dashboard, log group, or third-party status page to find out. Tools, dashboards, and runbooks per layer are not bureaucracy — they're the operability surface that lets a small team run a big system.

---

## Closing

The next time someone says "I'll build a SaaS this weekend, just frontend + backend", show them this article. They might still build it; they might even ship something. But they'll do it with their eyes open about what's underneath the iceberg.

Two boxes on a whiteboard is a *plan to write code*. Twenty boxes on a whiteboard is a *plan to run a business*. The gap between them is what every founder who's ever shipped a real product has had to walk.

The good news: every one of those 20 boxes is well-trodden. Stripe, AWS, Cloudflare, GitHub, Sentry, PostHog, Apple, Google — the infrastructure is mature, the docs are good, the price is fair. You don't need to invent any of it. You only need to know it exists, what it does, and when to reach for it.

That's what "system design" actually means in 2026. Not "how to design Twitter from scratch." How to **assemble a functioning, observable, recoverable, profitable product** out of a hundred parts, none of which you wrote.

If this resonated, the rest of this series goes deeper:

- [A frontend-to-backend system design field guide](https://mobigaurav.medium.com/production-system-design-for-ai-apps-a-frontend-to-backend-architects-field-guide-203160bd4f13) — CAP, concurrency, caching, rate limiting, RN/web architecture
- [Deploying the FastAPI backend to Elastic Beanstalk](/blog/fastapi-on-elastic-beanstalk) — bear traps, migrations, blue/green
- [Deploying the Vite + React frontend to Elastic Beanstalk](/blog/react-spa-on-elastic-beanstalk) — Docker AL2023, ALB cutover, CI/CD
- [Building production-grade RAG](https://mobigaurav.medium.com/building-a-real-time-rag-system-that-survives-production-traffic-e8f9946d39d0) — embeddings, retrieval, prompt engineering
- [Shipping Siri shortcuts in React Native](https://mobigaurav.medium.com/one-config-to-rule-them-all-shipping-siri-shortcuts-in-a-react-native-app-without-losing-my-mind-d4892414af5d) — App Intents, Spotlight, Action Button

Build small. Ship often. Keep the pyramid in your head. The other 18 layers are why your product survives Monday morning.

---

*Built and maintained by [Gaurav Kumar](https://github.com/mobigaurav). Source code, including every config, manifest, and CI workflow referenced here, lives at [github.com/mobigaurav/Vedic-AI](https://github.com/mobigaurav/Vedic-AI).*
