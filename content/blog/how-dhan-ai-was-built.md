---
title: "How Dhan AI was built: a freedom plan that never holds the money"
description: "A worldwide money companion on Expo, one FastAPI Lambda, Cognito, and Neon Postgres. Figures stay in tested Decimal code, unknown stays unknown, and the phone never sees a bank token."
date: "2026-12-29"
category: "Case study"
app: "dhan-ai"
order: 1
tags: ["Expo", "FastAPI", "AWS Lambda", "Plaid", "Cognito"]
---

Dhan AI answers one question: are you on track for the life you said you wanted? It is a daily money companion for a household. It does not hold money, place trades, or sell a ticker.

The product has a few hard rules. Figures are computed in tested Python `Decimal` code. A missing fact stays unknown. Growth and withdrawal rates are labeled assumptions. The freedom amount is typed, seeded from essential costs, and then editable. Country of residence is a country the person chooses, not a GPS trace.

## Layers before services

The first design listed responsibilities, not a cloud diagram.

| Layer | Responsibility | What runs there |
|---|---|---|
| Experience | What people touch | Expo app for iOS and Android |
| Access | Who is allowed | API Gateway and Amazon Cognito |
| Application | Plan, picture, connect, ask | One FastAPI app under `/v1/*` |
| System of record | Durable per-user truth | Neon Postgres with row-level security |

The phone never talks to the database, Plaid, or a model. Every request is HTTPS to `/v1/*` with a Cognito token. That is the only door.

## The lite stack

The launch topology is small on purpose. Idle cost matters more than a perfect VPC.

```text
Expo app ──HTTPS + JWT──► API Gateway ──► one FastAPI Lambda
                                            ├─ Neon Postgres
                                            └─ Plaid, read only
Portfolio site ──► Vercel
```

Sign-in is email, Apple, or Google. Native Apple on iPhone uses the system sheet, then the API verifies the Apple token and mints Cognito tokens. Google and Android Apple use the Cognito hosted UI in a system auth session, not an embedded WebView.

## Connection is the front door

Plaid is the rail for the US, Canada, and supported Europe. India Account Aggregator is parked. Until that login exists, India can paste a bank or UPI alert, and Android can read those alerts after SMS permission. Unsupported countries are told to come back later. Typing the figures still works.

Plaid Link is opened with a short-lived link token from the API. The access token stays on the server. Disconnecting a bank removes the imported balances, holdings, and movements. Typed figures stay.

iOS Link must not send an Android package name. Plaid validates that package even when the phone is an iPhone. Android sends `com.mobigaurav.dhanai` after that package is registered in the Plaid dashboard.

## The plan is arithmetic, not a model

Today shows one move: fill the cash buffer, pay the highest-rate debt, or invest toward freedom. The nest egg uses a labeled 5 percent growth assumption. Early retirement sketches are included at launch. Plus is not charged yet.

Picture holds the facts: cash, debts, investments, people, and a tax organizer built only from figures Dhan already has. The organizer is not a tax return.

Ask stays cited education. It does not invent a balance or a freedom date.

## Privacy by construction

- The picture is scoped to the signed-in account.
- Household people have no login.
- Continuous location is not collected.
- Export and delete live in the app.
- Privacy, terms, support, and delete-account pages live on this site.

## What I learned

A money product is safer when the arithmetic is boring and the missing facts stay missing. Connection can be the front door without turning the app into a broker. The cheapest stack that is still correct is one API, one database, and legal pages that actually resolve.
