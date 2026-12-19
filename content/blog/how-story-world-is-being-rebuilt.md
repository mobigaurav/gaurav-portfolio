---
title: "Rebuilding Story World: a bedtime app relaunch with spec-driven and agentic development"
description: "Upgrading an Ionic 4 app to Ionic 9, Angular 22 and Capacitor 9, auditing a legacy AWS catalog, and designing a parent-facing \"Create a Story\" feature where safety, quotas and privacy come before the model."
date: "2026-12-19"
category: "Case study"
app: "story-world"
order: 7
tags: ["Ionic", "Angular", "Capacitor", "AI safety"]
---

Story World is a bedtime app: illustrated stories, lullabies, and — in the relaunch — short personalized stories a parent can generate for their child. The original was built years ago on Ionic 4, Angular and Cordova, with NgRx for state. This is a write-up of the relaunch while it is in progress: how I am upgrading it, how I am deciding what is safe to ship, and how the work itself is organized.

## Start with a slice, not a migration

Jumping from Ionic 4 to Ionic 9 is not an upgrade; it is a rewrite of the shell. Instead of migrating in place, the modern app lives in its own folder while the legacy project stays runnable.

The first slice had narrow acceptance criteria: the production web build succeeds, the shell opens and shows an original sample story, and Capacitor syncs the same web build into both native projects. It passed on Ionic 9, Angular 22 and Capacitor 9 — and only then did the next slice begin.

Each slice after that follows the same loop:

1. **Write the spec.** User outcome, acceptance criteria and verification steps — including failure cases whenever user data, payments or access are involved.
2. **Build it with an agent.** The agent inspects existing code, makes a small change, runs the checks, and reports evidence and gaps.
3. **Review the evidence, not the narrative.** Readiness is decided from the diff and verification results.
4. **Put it in front of a family.** The smallest usable flow is tested during a real bedtime routine, and the spec is updated from what actually caused friction.

That last step is forward-deployed engineering in miniature, and it surfaces things no spec predicts — such as how awkward it is to switch between reading and listening with one hand in the dark.

## Auditing the legacy catalog before trusting it

The old app's content lives in S3, API Gateway and DynamoDB. Before migrating anything, a read-only inventory script audited it: matching story IDs across PDF, audio and image prefixes, lullaby recording pairs, and the categories each title belonged to.

Counting files proves completeness, not rights or quality. So the release target is defined in *approved* titles — 100 distinct stories and 100 distinct lullabies, each with source and rights documentation, content review and device checks — and the new app reads from a versioned, published catalog with stable IDs, age bands and rights fields. App clients get published asset references from controlled CDN paths; bucket listing and write access stay server-side.

## Create a Story: safety before the model

The new feature lets a parent choose an age band, a theme and a length, then generates a short story. The design decisions were made in this order:

| Concern | Decision |
|---|---|
| Who can generate | A signed-in parent account only. No child profiles or child identifiers in the first release. |
| Inputs | Structured choices, not free text, validated on the server. |
| Credentials | Model keys live only on the server. |
| Output | Structured responses are validated, then screened by moderation **before** display. If moderation is unavailable, the request fails closed. |
| Cost | Quota reserved atomically per parent account and idempotency key, plus a service-wide spending cap. |
| Privacy | Only the age band, theme and length reach the model. Prompts and results stay out of telemetry. Parents can delete saved stories and their account. |

The provider is a server setting. OpenAI is the first implementation, and Amazon Bedrock with input and output guardrails is evaluated against the same age-suitability, cost and latency criteria. Illustrations, when they come, are a separate moderated job — a story is never held back waiting for a picture.

## Sign-in and billing

Accounts use Amazon Cognito with the OIDC authorization-code flow and PKCE through the system browser. A parent account is required only for generation, sync or purchases — the curated library and lullabies work for guests.

Access is resolved by the backend from verified store transactions, never by the device. Purchase, restore, expiry and refunds are specified and tested in store sandboxes before any paid tier is enabled, and existing customers keep what they bought under its original terms.

## The bedtime interface

The product decisions are as specific as the technical ones: the first story and the lullaby are one or two taps away; the interface is dark and low-glare; text stays readable with enlarged type and screen readers; and there is a sleep timer. A returning reader reaches a story without signing in.

## Status

The modern shell, library slice and a local Create a Story preview are built and verified on the web, with native sync passing for iOS and Android. Real-device playback, store upgrade testing and the hosted generation service are the remaining gates before release.

## Takeaways

When a product serves children, write the safety and privacy decisions down before the feature, and make every one of them enforceable on the server. And when relaunching an old app, audit what you have before you promise what you will ship.
