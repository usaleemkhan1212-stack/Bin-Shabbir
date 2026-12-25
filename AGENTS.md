# Bin Shabbir — storefront development

A Next.js (App Router) storefront for a Pakistani fragrance house, with a bag
and a cash-on-delivery checkout. Read `README.md` first: it covers prices,
how orders flow, the environment variables and the image pipelines.

It was ported from a Shopify Hydrogen version (kept separately). There is no
Shopify here: the catalogue is local, the bag is in the browser, and orders go
to the house through `src/lib/order-delivery.ts`.

## Rules this codebase holds to

- **Prices live in one place**, `src/data/prices.ts`: Rs 4,000 – 5,000 per
  50 ml, set by how costly each fragrance's notes are, plus a flat Rs 200
  delivery charge per order (`DELIVERY_FEE`), both at the owner's request.
  The order endpoint always recomputes totals from that file and never trusts
  a price sent by the browser.
- **An order is placed only when the house will see it.** With no delivery
  channel configured in production, `/api/orders` refuses rather than
  pretending. Keep it that way.
- **The catalogue is nine handles**, in `src/data/fragrances.ts`.
- **Claim nothing the brand document does not support.** No reviews, ratings,
  urgency, stock counts, certifications, awards or delivery times, no
  delivery charge other than `DELIVERY_FEE`, and no claims about
  concentration, longevity or sillage.
- **No invented packaging.** The drawn compositions in
  `src/components/editorial/FragranceVisual.tsx` never depict a bottle, cap,
  label or box. The real bottle appears only in supplied photography.
- **The brand document is the authority** for names, meanings, taglines,
  note pyramids and colour. The site versions of stories, collection ledes and
  Our Story chapters (rewritten November 2026 at the owner's request) stay.

## Design system

`src/styles/tokens.css` is a frozen token core — leave it unedited.
`src/styles/brand.css` layers the brand on top. Work there.

Quiet luxury: a warm ivory page, near-black forest ink and a thread of gold.
Square edges, no shadows, space instead of decoration. Section titles and
controls are small, uppercase and widely tracked (`type-title`,
`type-eyebrow`, `link-line`); headlines are large Jost at regular weight.
Buttons are rectangles. The header is a full-width bar with the logo centred,
shop links left and house links right. Sections are not numbered. The home
hero crossfades the owner's campaign banners.

## Conventions

- Components first written for React Router use `Link`/`NavLink` from
  `~/components/ui/Link`, which take `to`. Keep using them.
- Anything with state or handlers starts with `"use client"`. Pages that read
  the query string on the client wrap their body in `<Suspense>`.
- Shared logic used by both the browser and the server (`cart-lines.ts`,
  `orders.ts`) must not be marked `"use client"`.

## Before finishing

`npm run typecheck && npm test && npm run build` — all three must pass.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
