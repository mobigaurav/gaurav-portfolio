---
title: "How Memory Book+ was built: Flutter, presigned uploads and an agent-run delivery pipeline"
description: "A photo-book and reel app for families — Flutter with Riverpod and Drift on the phone, a FastAPI Lambda with DynamoDB and private S3 behind it, AI video with an on-device fallback, and a GitHub flow where agents plan and build while a human approves."
date: "2026-12-19"
category: "Case study"
app: "memory-book"
order: 3
tags: ["Flutter", "DynamoDB", "S3", "Agentic development"]
---

Memory Book+ turns camera-roll photos into books, collages and short reels, and lets a family keep a shared book that only people with a code can see. It has a public "World" feed for people who choose to publish, and optional AI clips that animate a single photo.

The interesting engineering is less about any one feature and more about **where each piece of data lives**, and about **how the app gets built and shipped** — much of the delivery work is done by agents inside guardrails.

## The shape of the system

```text
Flutter app (iOS, Android)                      AWS (one stack, us-east-1)
  Riverpod · go_router · Drift   ──HTTPS + JWT──►  API Gateway → Lambda (FastAPI)
  native H.264 export                                ├─ DynamoDB: households, community
  RevenueCat for Premium + clip packs                ├─ S3: private media bucket
                                                     └─ optional video vendor (fal / Runway)
Next.js site (marketing, privacy, support) ──► Vercel
```

Sign-in uses the Cognito hosted UI with Apple and Google as identity providers. The API is FastAPI wrapped for Lambda, with routers for library, households, community, notes, AI, billing and notifications.

## The phone is the primary copy

The phone always keeps the original file. The cloud copy depends on what the person chose to do:

| Action | Record | Who can see it |
|---|---|---|
| Save a book or reel to your shelf | `library/<account>/index.json` in S3 | Only that account |
| Add to a family book | DynamoDB row keyed by the household code | People who have the code |
| Share a collage | Nothing stored — the system share sheet sends it | Whoever you pick |
| Publish to World | DynamoDB row plus files under `community/<post>/` | Anyone, after publish |

Two decisions here saved a lot of complexity:

- **A personal shelf is an S3 index file, not a table.** It is only ever read by its owner, in full, to restore a new install. A JSON document next to the media is simpler and cheaper than modeling it in a database.
- **Sharing a collage never touches the server.** The app paints a still image and hands it to the operating system. No upload, no retention, no moderation surface.

## Uploads never pass through the API

Every upload follows the same pattern: ask the API for permission, then talk to S3 directly.

```text
Phone ──POST /v1/library/uploads──► API ──► returns a 15-minute PUT URL for one key
Phone ──PUT file────────────────────────────► S3
Phone ──PUT /v1/library (with that key)──► API ──► verifies the key prefix, writes the index
```

The API checks that the key starts with that account's prefix, so a client cannot write into someone else's space even with a valid URL. Read URLs last an hour and are issued per key, per request.

Publishing to World inverts the order on purpose: the database row is written first with `published: false`, the file is uploaded, and only an explicit publish call — from the account that owns the row — makes it visible. A half-finished upload can never appear in the feed.

## AI clips with an honest fallback

Animating a photo uses an external video model. Those are slow, occasionally unavailable, and cost real money, so the design assumes failure:

- The phone holds a small clip wallet. Generating spends one clip *before* the request and refunds it if the request fails.
- If no vendor is configured or the vendor is down, the API answers `fallbackToOnDevice`, and the app renders a clip locally using native H.264 export.

The user always gets *a* result. The cloud is an upgrade, not a dependency.

## Purchases

RevenueCat sits between the app and both stores. Premium is a single entitlement with monthly and annual packages. Clip packs are a separate consumable product, deliberately not attached to the entitlement. Until the store returns a real price, buttons say "See the price" rather than showing a hard-coded number that might be wrong in another region.

## How the app gets built: agents inside guardrails

Memory Book+ is also where I took agentic development the furthest. Work starts as a GitHub issue and moves through labeled states:

```text
issue ─► agent:proposed ─plan─► agent:plan-ready ─approve─► agent:approved
   ─► agent builds a patch ─► PR into dev ─► CI ─► squash-merge ─► release PR ─ship─► main
```

- A **planner agent** writes the plan as an issue comment. Nothing is built until a human comments `approve`.
- A **build agent** runs in GitHub Actions without GitHub credentials. The workflow — not the agent — opens the pull request.
- **CI is the referee.** API tests, the web build, `flutter analyze` and `flutter test`, agent-definition validation, a branch policy, a plan gate that refuses unapproved work, and a docs check that requires architecture docs to change with the code.
- **Protected paths** — workflows, infrastructure, signing — cannot be changed by an automated build without recorded owner approval.
- If checks fail twice, the issue moves to `agent:needs-human`.

A human still decides what ships: a `ship` comment on the release pull request merges to `main`, deploys the site and dispatches the TestFlight and Play internal uploads.

The lesson: agents are productive when the *system* constrains them. Instructions in a prompt are suggestions; a required CI check is a rule.

## Takeaways

Decide where every byte lives before writing features, keep large files off your API, and design paid AI features so a vendor outage degrades the experience instead of breaking it.
