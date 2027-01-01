---
title: "How Truth & Dare + was built: a party game with remote content and no accounts"
description: "A Flutter and Riverpod game that updates its prompts without an app release — bundled content, a CDN-hosted catalog, Firebase Remote Config, deterministic daily prompts, and a one-time purchase."
date: "2026-12-19"
category: "Case study"
app: "dare-truth"
order: 6
tags: ["Flutter", "Riverpod", "Firebase", "Offline-first"]
---

Truth & Dare + is the classic party game, done carefully: a home hub, free Party mode with clean, fun and optional 18+ spicy filters, player rotation and favorites, and a Couples mode unlocked with a single lifetime purchase. There is no sign-up and no personal data — you open it and play.

A game like this lives or dies on its content. The engineering goal was simple to state: **ship new prompts without shipping a new build, and never show an empty screen.**

## Architecture

```text
Flutter app (iOS, Android)
  features/  party · couples · daily · favorites · players · settings
  data/      Prompt model · bundled repository · remote repository · Riverpod providers
  core/      Remote Config · ads · purchases · local storage · analytics

Prompt catalog JSON ──► S3 / CDN ──► fetched on launch, cached on device
Firebase: Remote Config · Analytics · Crashlytics
```

State is managed with Riverpod providers, which keep each feature independent and make the content pipeline easy to test in isolation.

## Content: bundled, cached, remote

Each prompt is a small record — an ID, a mode, truth or dare, a level, and the text. Loading follows a strict priority:

1. **Cached remote catalog**, if one has been downloaded before.
2. **The catalog bundled in the app**, if there is no cache or the cache fails to parse.

Separately, the app fetches the latest catalog from a CDN with an eight-second timeout. If the content changed, the new catalog replaces the cache for the next session. If the network fails, nothing happens — the game is already playable.

The catalog URL itself comes from **Firebase Remote Config**, so content can be moved, versioned or rolled back without touching the app. Every fetch outcome — invalid URL, HTTP failure, parse failure, success — is reported as an analytics event, which makes a broken content release visible within minutes.

## A daily prompt everyone shares

Daily prompts must be the same for everyone on a given day, without a server deciding. The app hashes the UTC date plus a salt with 32-bit FNV-1a and uses the result as an index into the catalog:

```text
index = fnv1a32("2026-12-19|party") mod catalogLength
```

It is deterministic, fair across the catalog, needs no backend, and the countdown to the next prompt is simply the time until UTC midnight.

## No-repeat shuffling

Nothing kills a party game faster than the same dare twice in one evening. The filtered pool is shuffled into a queue and drawn in order; only when the queue is exhausted is it reshuffled. No prompt repeats within a cycle, and the draw still feels random.

## Monetization tuned remotely

Ads are interstitials shown every *N* prompts, and *N* is a Remote Config value with a safe default. That allows tuning the balance between revenue and experience without a release. Premium is a one-time, non-consumable purchase that removes ads and unlocks Couples mode for life — no subscription.

## Privacy

No account, no name, no contacts. Player names, onboarding choices and the Spicy 18+ confirmation are stored locally. Analytics are limited to anonymous product events and crash reports, and the [privacy policy](/apps/dare-truth/privacy) states exactly that.

## Takeaways

For content-driven apps, separate *the app* from *the content* early. Bundle a good default, cache what you download, make the source configurable remotely, and instrument every step of the content pipeline so you know when it breaks.
