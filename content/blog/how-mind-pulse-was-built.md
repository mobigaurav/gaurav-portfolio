---
title: "How Mind Pulse+ was built: a camera heart-rate scan and a stress score that never leaves the phone"
description: "Rebuilding a SwiftUI wellness app in Expo for iOS and Android — a native camera module that emits three numbers per frame, pure-TypeScript signal processing, a baseline-relative stress score, and keeping the Apple Watch app."
date: "2026-12-19"
category: "Case study"
app: "pulsemind"
order: 4
tags: ["Expo", "Native modules", "Signal processing", "HealthKit"]
---

Mind Pulse+ started as a SwiftUI app for iPhone and Apple Watch: journaling, guided breathing, a focus timer and stress trends from HealthKit. Version 3.0 is a rebuild in Expo so the same product can ship on Android — and it adds a feature the original never had: **measure your pulse with the phone camera**.

This post covers the three hard parts: getting a usable signal out of a camera, turning noisy physiology into a score people can trust, and doing both without sending anything off the device.

## Architecture

```text
Expo app (React Native, expo-router, Zustand)
  ├─ ppg-camera      native module (Swift / Kotlin) → mean R, G, B per frame
  ├─ src/signal      pure TypeScript: detrend, peaks, heart rate, HRV, quality
  ├─ src/score       pure TypeScript: baseline-relative stress score
  ├─ src/health      HealthKit (iOS) · Health Connect (Android)
  └─ watch-bridge    native module → WatchConnectivity → existing watchOS app
```

There is no backend in the measurement path. Everything above runs on the phone.

## Pulse from a camera

Photoplethysmography works because blood absorbs light. Each heartbeat changes how much light passes through a fingertip pressed over the camera with the flash on — a tiny, periodic change in the red channel. For a face scan, the green channel carries the strongest signal.

### Three numbers per frame

The native module owns the camera session and computes the **mean red, green and blue of a region of interest** for each frame. Only those three averages cross the bridge to JavaScript. Frames are never stored, never encoded and never leave the device — which is both a privacy guarantee and a performance one, since the bridge carries a few bytes instead of video.

### The signal pipeline

The analysis in `src/signal` is pure TypeScript with no I/O, which makes it fully unit-testable with recorded samples:

1. **Validate the recording.** At least eight seconds, a frame rate of at least 12 fps, and — for finger scans — evidence the lens is actually covered: red must dominate and be bright.
2. **Detrend.** Subtract a moving average roughly 0.8 seconds wide to remove slow drift from pressure and lighting changes.
3. **Smooth and find peaks**, with a minimum distance between peaks derived from a 180 bpm ceiling.
4. **Compute intervals** between beats, discarding any implying a rate outside 42–180 bpm.
5. **Derive heart rate and HRV.** Heart rate from the mean interval; HRV as RMSSD when there are enough intervals.
6. **Score quality** from the consistency of intervals and, for face scans, how much the head moved. Below a threshold, the result is rejected with a specific instruction — *rest your hand, dim harsh light, and retry* — instead of a wrong number.

That last step is the product. A scan that says "try again" is far better than a confident 140 bpm caused by a shaky hand.

## A stress score relative to you

Absolute numbers mislead. An HRV of 40 ms is low for one person and normal for another. So the stress score in `src/score` compares today against **your own baseline** — the median of your recent HRV and resting heart rate:

- Lower HRV than your baseline raises strain (the largest weight).
- A higher heart rate than your resting baseline raises strain.
- Short sleep raises strain.
- Elevated breathing rate and low blood-oxygen readings add small adjustments when available.

Two rules keep the score honest:

- **Missing inputs are omitted, never faked.** If there is no sleep data, sleep simply does not contribute — it is not assumed to be average.
- **The app says "Calibrating" until it has at least three days of history.** Every driver is shown with its comparison, such as *"38 ms vs your 52 ms baseline"*, so the number is explainable.

## Keeping the Watch app

The watchOS app was already good, so it stayed native. A prebuild script embeds the existing Watch target into the generated iOS project, and a small `watch-bridge` module wires WatchConnectivity into the React Native app. Same bundle identifiers, same App Store listing — existing users simply update.

## Testing physiology without a body

Because signal and score are pure functions, they are covered by Jest tests with synthetic sample series: the pipeline must recover a 72 bpm and a 90 bpm pulse, reject too-short recordings and uncovered lenses, and use the green channel for face scans. The score tests check calibration, missing vitals, and that a blood-oxygen value reported as a fraction is not mistaken for a dangerously low percentage. On the web, the scan screen runs a clearly labeled demo signal so the interface can be reviewed without a device.

## Responsibilities

Mind Pulse+ is wellness software, not a medical device. The app says so where it matters, includes a crisis note, and never presents a score as a diagnosis. Health data and camera frames stay on the phone.

## Takeaways

Push heavy, privacy-sensitive work to the edge, reduce it to the smallest useful signal as early as possible, and keep the math in pure functions you can test. And when the input is noisy, design the failure message as carefully as the success screen.
