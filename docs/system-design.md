# NoventraLabs website — system design

This document describes how the NoventraLabs site is built, how content flows through it, and how a change reaches the public Vercel URL.

The site is one Next.js app. It is the company home, the catalog of every product, and the place each app's store listing can point for privacy, terms, support, and account deletion. There is no separate website per app.

## What the site is for

- Present NoventraLabs: what we build, what we create, and where the studio is going.
- Give each app one public home: features, screenshots or a concept screen, store links, and legal pages.
- Publish writing: case studies, engineering notes, and the Medium feed.
- Take messages through a contact form, without publishing a personal email address.
- Keep a founder page for Gaurav Kumar. The portrait is intentionally not shown yet; the image markup is commented out on `/founder`.

Public production URL:

`https://gaurav-portfolio-gaurav-kumars-projects-4cec24f5.vercel.app`

A custom domain can be attached later in Vercel. Until then, this production URL is the public one. URLs that contain a random deployment hash, such as `gaurav-portfolio-ff8juqpz9-….vercel.app`, are deployment URLs. Vercel protects those with a login. They are not the link to put in an app or to share.

## Runtime and stack

| Piece | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 15.5.31, App Router | Static pages, route handlers for sitemap and robots, image optimization |
| UI | React 19, Tailwind CSS 4 | One design system for marketing pages and app pages |
| Language | TypeScript | App registry, blog metadata, and page props are typed |
| Articles | Markdown and MDX in `content/blog` | Case studies live in the repo and render at build time |
| Medium | RSS feed plus a committed snapshot | New Medium posts appear without a code change; the snapshot covers a failed fetch |
| Contact | Formspree | The site has no backend of its own |
| Hosting | Vercel, connected to GitHub | A merge to `main` builds and deploys production |

`next`, `@next/mdx`, and `eslint-config-next` are pinned to the 15.5 line. `next-mdx-remote` is on version 6. Both upgrades were required because Vercel refused to deploy older versions. See [Deploying to Vercel](#deploying-to-vercel).

## How a request is served

```text
Browser
  → Vercel edge
    → static HTML for marketing, app, legal, and article pages
    → Next.js image optimizer for local icons and Medium thumbnails
    → Formspree, only when someone submits the contact form
```

Most pages are generated ahead of time. `app/blog/page.tsx` sets `revalidate = 86400`, so the Medium list can refresh once a day without a new deploy. Article pages and app pages use `generateStaticParams`, so every known slug is built as static HTML.

There is no application database, no user accounts, and no server session. The only outbound calls from the site itself are:

1. The Medium RSS feed, during page generation and daily revalidation.
2. Formspree, when the contact form is submitted from the browser.

## Content model

Content is not stored in a CMS. It lives in the repository, so a pull request is the review step.

### Site identity

`lib/site.ts` holds the company name, public URL, social links, Formspree endpoint, and founder name. The header, footer, metadata, sitemap, and contact page read from it. `NEXT_PUBLIC_SITE_URL` overrides the fallback URL when it is set in Vercel.

### App registry

`lib/apps.ts` is the source of truth for products. One entry produces:

- the home-page showcase or workshop card
- `/apps` and `/apps/<slug>`
- privacy, terms, support, and delete-account pages, when those fields exist
- footer links, sitemap entries, and the "How it was built" link when a case study names the same slug

An app with `status: "live"` shows store buttons. An app with `status: "building"` shows "Coming to" and an early-access link. If an app has no screenshots, `components/concept-screens.tsx` draws a phone mock-up instead.

Icons and screenshots live in `public/apps/<slug>/`. Adding a file there and pointing the registry at it is enough; the pages do not hard-code image paths.

Current products:

| Slug | Name | Status |
| --- | --- | --- |
| `vedic-ai` | Vedic AI | Live |
| `arogya-ai` | Arogya AI | Live |
| `memory-book` | Memory Book+ | Live |
| `pulsemind` | Mind Pulse+ | Live |
| `istreamx` | iStreamX | Live |
| `dare-truth` | Truth & Dare + | Live |
| `dhan-ai` | Dhan AI | In the workshop |
| `story-world` | Story World | In the workshop |

Mind Pulse+ keeps older policy URLs at `/policies/pulsemind/privacy` and `/policies/pulsemind/terms`, because existing store listings already point there.

### Writing

Each file in `content/blog` has frontmatter: title, description, date, category (`Case study` or `Engineering`), and optionally `app`, `order`, `featured`, and `tags`. `lib/blog.ts` reads those files, estimates reading time, and builds heading IDs for the article table of contents.

A case study whose `app` matches a registry slug is linked from that app page.

Medium posts are not copied into the repo as articles. `lib/medium.ts` fetches `https://medium.com/feed/@mobigaurav`, keeps images from `cdn-images-1.medium.com`, and merges the result over `content/medium.json`. If the feed fails, the snapshot still renders. `next.config.ts` allows that image host.

After adding or editing a local post, regenerate the feed:

```bash
npm run generate:rss
```

That writes `public/rss.xml`.

### Pages

| Path | What it is |
| --- | --- |
| `/` | Company home: apps, workshop, how we build, ambitions, writing |
| `/apps` | Catalog |
| `/apps/<slug>` | Product page |
| `/apps/<slug>/privacy`, `/terms`, `/support`, `/delete-account` | Legal and support, when the app defines them |
| `/founder` | Founder page |
| `/blog` | Case studies, engineering notes, Medium |
| `/blog/<slug>` | One local article |
| `/contact` | Form and app support links |
| `/rss.xml`, `/sitemap.xml`, `/robots.txt` | Feeds and crawlers |
| `/app-ads.txt` | AdMob authorization file for apps that show ads |

Short links such as `/vedic`, `/dhan`, and `/storyworld` redirect to the matching app page. Old `/projects` URLs redirect to `/apps`. `/about` redirects to `/founder`.

## Design and rendering choices

The visual system is a dark studio site: a shared header and footer, a serif display face for headlines, and per-app accent colours applied as CSS variables from the registry theme.

Article pages render Markdown with `next-mdx-remote`, GitHub-flavoured tables, heading anchors, and syntax highlighting. Wide tables and code blocks scroll inside their own box so a phone does not scroll sideways. The table of contents stays in view on a large screen and highlights the section being read.

Images use `next/image`. Local app art is served from `public/`. Medium thumbnails are allowed only from the Medium CDN.

The contact form posts to Formspree from the browser. A failure tells the visitor to try again or use LinkedIn. No email address is rendered on the site.

## Local development

```bash
npm install
npm run dev
```

Before a release, these should pass:

```bash
npx tsc --noEmit
npx next lint
npx next build
```

Vercel's production build currently skips TypeScript and ESLint errors (`ignoreBuildErrors` and `ignoreDuringBuilds` in `next.config.ts`). That does not make those checks optional. A local `next build` is the check that matches what Vercel runs after dependency install.

If a local `next dev` is already using `.next`, run the production build in a separate copy of the repo so the two processes do not fight over the same build directory.

## Deploying to Vercel

The GitHub repository `mobigaurav/gaurav-portfolio` is connected to the Vercel project `gaurav-portfolio` under `gaurav-kumars-projects-4cec24f5`. The production branch is `main`.

### What happens on a push

1. A branch is pushed to GitHub.
2. A pull request into `main` starts a Vercel Preview deployment.
3. Vercel clones the commit, runs `npm install`, detects Next.js, and runs `npm run build`.
4. If the build succeeds and the dependency check passes, Vercel publishes the output.
5. Merging the pull request into `main` starts a Production deployment.
6. The production alias updates only after that production deployment succeeds.

A successful preview does not update the public site. Only a successful production deployment does.

### Steps for a change

1. Start from the latest `main`, not from an old feature branch. Later work on `main` — for example the Dhan AI and Story World icons, screenshots, and legal pages — will otherwise be missing.
2. Make the change locally and run typecheck, lint, and a production build.
3. Commit and push a branch.
4. Open a pull request into `main`.
5. Wait until the Vercel check on that pull request is green. Open the preview if you need to look at it, but remember the hashed preview URL asks for a Vercel login.
6. Merge the pull request.
7. Confirm the Production deployment for that merge commit succeeded.
8. Open the public URL and check the pages that changed.

```bash
git checkout main
git pull origin main
git checkout -b your-branch
# edit, then:
npx tsc --noEmit
npx next lint
npx next build
git add -A
git commit -m "Describe why the change exists"
git push -u origin your-branch
```

Then open the pull request on GitHub and merge it after the preview build passes.

### How to tell which URL is public

| URL | Who can open it |
| --- | --- |
| `https://gaurav-portfolio-gaurav-kumars-projects-4cec24f5.vercel.app` | Anyone |
| A URL with a deployment hash in the hostname | Vercel login required |

If an incognito window asks for a Vercel login, the hashed deployment URL was opened. Use the production URL above.

### Deploy failures already seen

The first production attempt after the portfolio rebuild failed even though `next build` completed. Vercel blocked the deployment after the build:

- Next.js `15.3.5` was rejected for CVE-2025-66478. The fix was Next.js `15.5.31`.
- `next-mdx-remote` `5.0.0` was rejected for CVE-2026-0969. The fix was `next-mdx-remote` 6.

In both cases the log ended with `Build Completed` and then a vulnerable-dependency message. A green compile is not enough; the Vercel check on the pull request has to succeed, and the Production deployment for the merge has to succeed too.

If a deployment fails:

1. Open the failed deployment from the pull request's Vercel check.
2. Read the end of the build log, not only the compile step.
3. If the log says a dependency is vulnerable, upgrade that package, commit the lockfile, and push again.
4. Do not merge until the new preview deployment succeeds.

### Environment

The site does not need secret environment variables to build. Optional:

- `NEXT_PUBLIC_SITE_URL` — canonical URL for metadata, sitemap, and RSS. If it is unset, the production Vercel URL is used.

Formspree receives the contact form. That endpoint is a public form URL, not a server secret.

## Adding an app

1. Add `public/apps/<slug>/icon.png` and any screenshots.
2. Add one entry to `apps` in `lib/apps.ts`.
3. Use `status: "building"` until the store listing is live.
4. Add privacy, terms, support, and delete-account content, or set `legalLinks` if those pages are hosted elsewhere.
5. Optionally add a case study in `content/blog` with `app: "<slug>"`.
6. Run the local checks, push a branch, and merge through the Vercel flow above.

## What this site deliberately does not do

- It does not host a backend for the mobile apps.
- It does not publish a personal email address.
- It does not replace the App Store or Google Play listings. Those listings should link here for privacy, terms, and support.
- It does not deploy from a laptop. Production changes go through GitHub and Vercel.
