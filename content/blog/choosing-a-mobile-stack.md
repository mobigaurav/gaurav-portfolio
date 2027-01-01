---
title: "Choosing a mobile stack in 2026: what eight shipped apps taught me"
description: "SwiftUI, React Native with Expo, Flutter and Ionic with Capacitor — I have shipped on all of them. A practical decision framework based on product constraints rather than benchmarks, with the reasoning behind each of my apps."
date: "2026-12-18"
category: "Engineering"
tags: ["Mobile", "Architecture", "Expo", "Flutter", "SwiftUI"]
---

Framework debates usually compare renderers and benchmarks. In practice, the stack decision is decided by a handful of product constraints — and by the team that has to live with it. I have shipped products on every mainstream option, so here is the framework I actually use, and the reasoning behind each app in my studio.

## The apps and their stacks

| App | Stack | Deciding constraint |
|---|---|---|
| iStreamX | Swift, SwiftUI, AVKit | iOS-only, deep media and casting APIs |
| Mind Pulse+ 2.x | SwiftUI, HealthKit, watchOS | iPhone and Apple Watch only |
| Mind Pulse+ 3.0 | Expo with native modules | Android launch, camera signal processing, keep the Watch app |
| Vedic AI | React Native | One UI for iOS and Android, TypeScript shared with the web app |
| Arogya AI | Expo | Health integrations on both platforms, fast iteration |
| Dhan AI | Expo | iOS and Android the same week for the US and India |
| Memory Book+ | Flutter | Books and collage studio painted identically on both phones |
| Truth & Dare + | Flutter | Custom animated UI, small team, both stores |
| Story World | Ionic 9, Angular 22, Capacitor 9 | Content-first reader with a large existing Angular codebase |

No single answer appears in that table — and that is the point.

## Five questions that decide it

### 1. Do you need both platforms at launch?

If the honest answer is "iOS only, for the foreseeable future", go native. SwiftUI is productive, and you get every new Apple API on day one. iStreamX leans on AVKit, AirPlay and the Google Cast SDK; a cross-platform layer would have added friction and nothing else.

If you need iOS and Android in the same week — Dhan AI targets the US, where iOS matters, and India, which is overwhelmingly Android — a single UI codebase stops being a preference and becomes the product constraint.

### 2. What does your team already write?

The cost of a new language is underrated. For a money app or a health app, I would rather the team write code it can review in its sleep. My backends are Python and my web apps are TypeScript, which tips most new products toward React Native: one language across mobile, web and the tooling agents work in.

My rule for Dhan AI was blunt: *do not learn a new language on a money app.*

### 3. How custom is the rendering?

Flutter draws every pixel itself, which is exactly what you want when the product *is* the rendering. In Memory Book+, the book, the collage studio, the paywall and the AI lab are written once and painted by the same engine on both phones; native code is reserved for the camera roll, purchases, sign-in and the video encoder. Truth & Dare + is mostly custom animated cards. Flutter keeps both consistent across platforms with very little platform-specific code.

React Native renders real native views, which feels right for forms, lists and system-styled screens — most of a typical product.

### 4. Is it content in a web view's comfort zone?

Ionic with Capacitor is a web app in a native shell. That is the wrong tool for a dense, camera-heavy companion, and the right one for a reader: Story World is text, illustrations and audio, and it already had years of Angular behind it. Upgrading to Ionic 9 and Capacitor 9 kept that investment while giving it a modern shell.

### 5. Where will you need native code?

Every serious app eventually needs something the framework does not provide. Plan the seam before you need it.

Mind Pulse+ is the example. Heart-rate measurement needs direct camera access at frame rate; that lives in a small Swift and Kotlin **Expo native module** that sends three averaged numbers per frame to TypeScript. The existing watchOS app is embedded by a prebuild script and connected through a second module. The rest of the app stays in TypeScript.

## Expo is React Native

A recurring confusion: Expo is not a different renderer. It is React Native with a better toolchain — config plugins, a router, managed builds and a clean path to native modules. I no longer start from a bare React Native project, and I do not treat "ejecting" as a one-way door. When native code is needed, it goes into a module behind a TypeScript interface.

## Options I avoid

- **Two fully native apps** for a small team. Two UIs, two design systems, two sets of store bugs.
- **Kotlin Multiplatform for a Python-centric team.** It shares logic well, but my source of truth for business logic is already Python on the server; sharing it again in Kotlin duplicates it.
- **Deprecated frameworks** that still appear in "best hybrid frameworks" lists. Treat those lists as catalogs, not recommendations.

## The part that matters more than the stack

World-class apps are built from craft — typography, color, motion, empty states, error messages — not from a renderer. Plenty of excellent apps ship on React Native, and Flutter can look just as good. Switching engines rarely improves retention. A clearer first-run experience almost always does.

Pick the stack that removes your biggest risk, plan your native seams, and spend the time you saved on the product.
