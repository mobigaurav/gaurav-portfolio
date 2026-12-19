---
title: "How Vedic AI was built: retrieval over scripture, end to end"
description: "A case study of Vedic AI — from a 20,000-passage corpus to cited answers on iOS, Android and the web. Retrieval design, caching, the Siri integration, deployment on Elastic Beanstalk, and what I would change."
date: "2026-12-19"
category: "Case study"
app: "vedic-ai"
order: 1
featured: true
tags: ["RAG", "FastAPI", "React Native", "AWS"]
---

Vedic AI answers questions about the Bhagavad Gita, the Upanishads, the Puranas and the epics. Every answer quotes the verse it comes from. That single requirement — *show the source* — shaped almost every decision in the system.

This is the end-to-end story: the product constraint, the architecture, the parts that were harder than they looked, and what I would do differently.

## The product constraint

Ask a general-purpose chatbot about dharma and you get a fluent, plausible paragraph with no way to check it. For scripture that is the wrong product. People want to read the verse, see the chapter, and decide for themselves.

So the requirements were:

- **Grounded.** An answer may only use passages that were retrieved for this question.
- **Cited.** Each answer carries the text, chapter and verse it relied on.
- **Fast enough to feel conversational.** Under three seconds for a fresh question, near-instant for common ones.
- **One backend for three clients.** iOS, Android and the web at [mysticvedic.com](https://mysticvedic.com).

## Architecture at a glance

```text
React Native app (iOS, Android)      React web app
          │                                │
          └──────────── HTTPS ─────────────┘
                         │
              ALB → Elastic Beanstalk (Docker)
                         │
                FastAPI service (async)
     ┌──────────┬────────┴──────┬───────────────┐
     │          │               │               │
   Redis     OpenAI          Pinecone        MongoDB
 (answer    embeddings +    (vector index)  (passage text,
  cache)    gpt-4o-mini                      metadata)
                         │
                   PostgreSQL (users, entitlements, birth charts)
```

The service is deliberately boring: FastAPI, async I/O everywhere, no orchestration framework in the request path.

## The retrieval pipeline

A question goes through five steps.

1. **Normalize and check the cache.** Lowercase, collapse whitespace, strip punctuation, then hash. Redis holds recent answers for an hour.
2. **Embed the question** with `text-embedding-3-small`.
3. **Query Pinecone** for the top five passages. The index stores only vectors and IDs.
4. **Hydrate from MongoDB.** The full passage text, translation, chapter and verse live in Mongo, fetched in parallel with `asyncio.gather`.
5. **Generate** with `gpt-4o-mini`, instructed to answer only from the supplied passages and to cite them.

Keeping text out of the vector index was one of the better early calls. Pinecone stays small and cheap, re-embedding never touches the source of truth, and fixing a typo in a translation is a single Mongo update.

### Why no framework

Frameworks like LangChain are great for prototyping, and that is where I used one. The production request path is five direct function calls. A framework would add abstraction over those calls without adding capability, and it makes latency harder to profile. In production I want every network hop visible in a trace.

### Caching that pays for itself

About a third of questions are near-repeats: *"What does Krishna say about duty?"*, *"What is karma yoga?"*. The Redis cache keyed on the normalized question serves those in roughly 5 ms instead of the 1.5–2.5 seconds a full retrieval and generation takes. On a corpus of roughly 20,000 passages, that cache is the single largest cost and latency win in the system.

The trade-off is freshness, which is why the TTL is short. An hour is long enough to absorb a burst of the same question and short enough that a corpus or prompt change shows up the same day.

## Citations are a contract, not decoration

The model receives passages with stable IDs and must reference those IDs. The API then maps IDs back to display text on the server. The client never trusts a citation string the model wrote — it renders the passage that was actually retrieved.

That one rule eliminated the most embarrassing failure mode of RAG systems: a confident answer citing a verse that does not say what the answer claims.

## The mobile app

The app is React Native with a single codebase for iOS and Android. A few details mattered more than expected:

- **A daily ritual, not just a chat box.** The wisdom card gives people a reason to open the app when they have no question in mind.
- **Siri and App Shortcuts.** "Draw a wisdom card with Vedic AI" works from Siri, and a long press on the icon jumps straight to Ask. One `shortcuts.config.json` generates the iOS App Intents and the Android shortcuts, which I wrote up separately on Medium.
- **Subscriptions through RevenueCat.** Store receipts are verified server-side, and the backend — not the device — decides what a user can access.

## Deployment

Both the API and the web app run as Docker containers on AWS Elastic Beanstalk behind an Application Load Balancer, with TLS from ACM and DNS in Route 53. For the API, GitHub Actions builds the image once, pushes it to the GitHub Container Registry, and Elastic Beanstalk pulls that exact image — deploys take seconds instead of compiling dependencies on a small instance. Migrations run as their own deploy step before new code takes traffic, and all state lives outside the instance in Postgres and Redis. The web app ships with a blue/green CNAME swap so a release never drops traffic.

I documented both pipelines in full — every config file and every trap — in the two deployment guides in the Engineering section of this site.

## What I would change

- **Hybrid retrieval.** Pure vector search sometimes misses exact Sanskrit terms. A keyword pass merged with the vector results would fix most of those misses.
- **Evaluation before features.** I built a regression set of questions with expected citations later than I should have. It is now the first thing I build on any retrieval product.
- **Semantic caching.** The exact-match cache works, but [Arogya AI](/blog/how-arogya-ai-was-built) taught me that a similarity threshold catches far more near-duplicates.

## Takeaways

Retrieval-augmented generation is mostly a data and product problem. The model call is the easy part. The work is in deciding what counts as a source, keeping the source of truth separate from the index, making citations verifiable, and caching aggressively where users repeat themselves.
