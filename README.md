# NoventraLabs — apps & studio

One Next.js site for the portfolio and every app: product pages, store links, privacy policies, terms, support and account-deletion pages.

```bash
npm install
npm run dev
```

## Adding or updating an app

Every app is one entry in [`lib/apps.ts`](lib/apps.ts). The home page, `/apps`, the app page, the footer, the sitemap and the legal pages all read from it.

1. Put the icon (512×512 PNG) and any store screenshots (720px wide JPG) in `public/apps/<slug>/`.
2. Add an entry to `apps` with a unique `slug`, brand `theme` colours, features and store links.
3. Use `status: "building"` for an app that is not out yet. It shows in "In the workshop".
4. Add `privacy`, `terms`, `deleteAccount` and `support` to publish those pages, or point `legalLinks` at pages hosted elsewhere.

Pages created for an app:

| Page | Path |
| --- | --- |
| Product page | `/apps/<slug>` |
| Privacy policy | `/apps/<slug>/privacy` |
| Terms of use | `/apps/<slug>/terms` |
| Support | `/apps/<slug>/support` |
| Delete account | `/apps/<slug>/delete-account` |

Mind Pulse+ keeps its original policy URLs under `/policies/pulsemind/` because the App Store listing links to them.

## System design

How the site is built, and the Vercel deploy steps, are in [`docs/system-design.md`](docs/system-design.md).

## Configuration

`NEXT_PUBLIC_SITE_URL` sets the canonical URL used in metadata, the sitemap and the RSS feed. Run `npm run generate:rss` after adding a post to `content/blog/`.
