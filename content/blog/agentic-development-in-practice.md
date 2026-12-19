---
title: "Agentic development in practice: shipping a studio's worth of apps with guardrails, not vibes"
description: "How I use coding agents across production apps — specs before code, evidence over narrative, CI as the enforcement layer, and humans owning the merge. Concrete workflows from Memory Book+, Story World and Vedic AI."
date: "2026-12-17"
category: "Engineering"
tags: ["AI agents", "CI/CD", "Engineering process"]
---

I build and maintain several production apps across iOS, Android, the web and AWS. That is only possible because coding agents do a large share of the implementation. It is also only *safe* because of how the work around them is structured.

This is the process, stripped down to what has held up in production.

## 1. Specs before code

An agent will build exactly what you describe, including the parts you described badly. So every change starts with a short spec in the repository:

- **The user outcome** in a sentence.
- **Acceptance criteria**, including the failure cases whenever user data, payments or access are involved.
- **Verification steps** — how we will know it works, on which device, with which command.

When a decision cannot be made on paper — a real-device behavior, an old build, a model evaluation — I run a short discovery spike first, record what it proved, and update the spec before building. Story World's relaunch is planned entirely this way, one vertical slice at a time.

## 2. Small slices, end to end

Agents are reliable on small, well-bounded changes and unreliable on sprawling ones. Each slice should cut through every layer it needs — UI, API, data — and be shippable on its own. "Browse, read and play one story on web, iOS and Android" is a slice. "Migrate the app" is not.

## 3. Evidence over narrative

An agent's summary of its own work is a claim, not a fact. I ask for evidence: which checks ran, what passed, what was *not* verified and why. A reviewer decides readiness from the diff and that evidence.

This became important enough that I built a small tool for it, **Dock**, which collects open pull requests and uncommitted agent work into a morning inbox and labels each claim as passed, failed or unknown based on actual check results. It can preview a merge, but it never merges without a person confirming.

## 4. Let CI enforce the rules

Instructions in a prompt are suggestions. A required check is a rule. In Memory Book+, the pipeline enforces:

| Rule | Enforcement |
|---|---|
| Work was planned and approved | A plan gate fails the pull request if the issue was not approved |
| Architecture docs change with the code | A docs check fails if they did not |
| Branches flow in one direction | A branch policy job |
| Sensitive files stay untouched | Workflows, infrastructure and signing files are protected paths |
| Agent definitions are valid | A validator runs on every pull request |
| The product still works | API tests, web build, `flutter analyze` and `flutter test` |

The build agent itself runs without repository credentials; the *workflow* opens the pull request. If checks fail twice, the issue is handed to a human instead of looping.

## 5. Humans own the merge and the release

The lifecycle in Memory Book+ is explicit:

```text
issue → plan (agent) → approve (human) → build (agent) → PR → CI
      → merge to dev → release PR → ship (human) → site + store builds
```

Two words — `approve` and `ship` — are the human control points. Everything between them can be automated because everything between them is checked.

## 6. Keep the repository legible to agents

Agents read your repository the way a new hire does, only faster and more literally. What helps both:

- An `AGENTS.md` with the commands, conventions and boundaries that matter.
- Architecture docs that are short, current and enforced by CI.
- Pure, tested functions for anything mathematical — Mind Pulse's signal processing and Dhan's money maths are libraries with tests, not logic buried in screens.

## What this buys

Throughput, obviously. But the bigger win is consistency: every change, whoever or whatever wrote it, passes the same gates and leaves the same trail. The process is the product of the studio — the apps are what it produces.
