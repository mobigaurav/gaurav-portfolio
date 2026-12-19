---
title: "How Arogya AI was built: a wellness companion on a near-zero idle budget"
description: "Cited answers, ingredient scans and lab trends — on Expo, one FastAPI Lambda, Neon Postgres with pgvector, and Amazon Bedrock. The layered design, a semantic answer cache, procedural audio on CloudFront, and the guardrails a health product needs."
date: "2026-12-19"
category: "Case study"
app: "arogya-ai"
order: 2
tags: ["AWS Lambda", "pgvector", "Bedrock", "Expo"]
---

Arogya AI is a private wellness companion. You can ask a question and get a cited answer, scan a food or cosmetic barcode, read a daily briefing built from Apple Health or Health Connect, and — on Plus — upload lab PDFs and watch your results trend over time.

It is also a product with two hard constraints that pull in opposite directions: **it handles sensitive health data**, and **it had to cost almost nothing when nobody is using it**. This post is about how the architecture satisfies both.

## Layers before services

The first design document did not list services. It listed responsibilities:

| Layer | Responsibility | What runs there |
|---|---|---|
| Experience | What people touch | Expo app for iOS, Android and iPad; Next.js site |
| Access | Who is allowed, and how much | API Gateway, Cognito, quotas for Free and Plus |
| Application | Orchestrate product features | One FastAPI app under `/v1/*` |
| Intelligence | Read documents, write language | Bedrock Nova Lite, Titan embeddings, Textract, Open Food Facts |
| System of record | Durable per-user truth | Neon Postgres with row-level security; an encrypted S3 bucket for PDFs |

One rule falls out of this table: **clients never call a model or a database directly.** Every request is HTTPS to `/v1/*` with a Cognito token. That makes quotas, guardrails and audit trivial to reason about, because there is exactly one door.

## The "lite" stack

The original plan was a VPC with RDS, private subnets and several Lambdas. It was correct and it was expensive to leave running. The launch topology is intentionally smaller:

```text
Expo app ──HTTPS + JWT──► API Gateway ──► one FastAPI Lambda (no VPC)
                                            ├─ Neon Postgres + pgvector
                                            ├─ S3 (lab and visit PDFs, encrypted)
                                            └─ Bedrock · Textract · Open Food Facts
Marketing site ──► Vercel
```

Idle cost sits between zero and about fifteen dollars a month plus model usage. The heavier design is not thrown away — it is the documented "harden" phase, to adopt when traffic justifies it.

A detail worth stealing: lab parsing can outlast API Gateway's ~29-second limit. Instead of adding a queue, the Lambda **invokes itself asynchronously** to run Textract and structuring, and the app polls for the result.

## Ask: retrieval with guardrails first

An Ask request walks through a fixed sequence:

1. Authenticate and check quota.
2. Run guardrails and intent detection. Anything that looks like an emergency returns immediately with guidance to seek care — and **is never cached**.
3. Embed the question with Titan.
4. Check the answer cache.
5. Retrieve from the curated knowledge library in pgvector and generate a cited answer with Nova Lite.
6. Store the answer and record usage.

Answers deep-link into existing Discover content — a yoga sequence, an Ayurveda practice — rather than inventing new poses, herbs or meal plans. The model explains; the curated library prescribes.

## A semantic answer cache in Postgres, not Redis

Wellness questions repeat with small variations: *"Is turmeric good for inflammation?"* and *"does turmeric help inflammation"* should not cost two model calls.

```text
question ─► SHA-256 of normalized text ─► exact hit? ─► serve
                     │ miss
                     ▼
     nearest cached Titan embedding (cosine ≥ 0.92) ─► hit? ─► serve
                     │ miss
                     ▼
            retrieve + generate ─► upsert cache (TTL 7 days)
```

Why Postgres? Near-duplicate matching needs vectors, and the vectors already live in pgvector. Redis would have meant another service on the bill and a second place to store embeddings. If volume ever demands it, Redis goes *in front* of this table as an exact-hash layer — it does not replace it.

Two rules keep the cache honest:

- **Caution notes are applied after the cache read**, so a stored answer never carries stale personal context.
- **Cache hits still count against quota.** Otherwise the free tier could be farmed through repeated questions.

## Scan and labs

Scans resolve barcodes against Open Food Facts and Open Beauty Facts, or accept pasted ingredients, and score them with deterministic rules. A language model only writes an optional short narrative on top — the score itself never depends on a model.

Labs on Plus upload straight to the encrypted bucket through a presigned URL, then Textract reads the PDF and Nova structures the results into rows the app can chart. The daily briefing follows the same discipline: Nova returns JSON, a validator checks it, and there is at most one briefing per user per day, reused on every open.

Plus is gated at the screen entrance with a paywall. A free user never starts an upload only to be refused halfway through.

## Calm Sounds: an audio library without an API

The app includes looping ambient sounds. Rather than licensing a library, a Python script synthesizes them offline. Files are named `<id>.<sha8>.m4a`, so a CDN can cache them for a year: a re-render produces a new name and nothing goes stale. A small manifest, cached for five minutes, tells the app what exists.

Everything sits in a dedicated private bucket behind CloudFront with origin access control — physically separate from the bucket that holds health documents. Adding a sound is a publish script, not an app release. I wrote the full pipeline up on Medium.

## Privacy by construction

- Health documents live only in an encrypted bucket, reachable through short-lived signed URLs.
- Postgres row-level security scopes every read and write to the signed-in user.
- Quotas are enforced in the API, never the client.
- Apple Health and Health Connect data stay on the device unless the user explicitly syncs.
- The wellness disclaimer is its own step in onboarding, separate from accepting the privacy policy and terms.

## What I learned

Start from layers and the cost envelope, not from a service diagram. The cheapest architecture that is still correct is usually one process, one database and a clear upgrade path — written down before you need it.
