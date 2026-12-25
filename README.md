# Bin Shabbir — storefront

The website of Bin Shabbir, a Pakistani fragrance house: nine fragrances in
three collections, a Scent Studio quiz, the house's story, a bag and a
**cash-on-delivery** checkout.

Built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4.
There is no database and no Shopify: the catalogue lives in `src/data`, the bag
lives in the customer's browser, and each order is sent to the house by email
and/or webhook.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Before shipping a change: `npm run typecheck && npm test && npm run build`.

Node 20.9 or newer is required.

## Prices and delivery

Prices sit in the house range of **Rs 4,000 – 5,000 for 50 ml**, placed by
how costly each fragrance's notes are (oud, saffron and iris highest; citrus,
fruit and musk lowest):

| Rs | Fragrances |
| --- | --- |
| 5,000 | Naqsh, Laila Majnu, Karwan |
| 4,750 | Zulaikha, Dilkash |
| 4,500 | Fateh, Zarkash |
| 4,250 | Kohsar |
| 4,000 | Almas |

Delivery is a flat **Rs 200 per order**, added once at checkout.

Both live in one file, [`src/data/prices.ts`](src/data/prices.ts) (`PRICES`
by handle, and `DELIVERY_FEE`). Cards, product pages, the bag, checkout and
the order emails all follow.

## How an order works

1. The customer adds bottles to the bag (kept in their browser's storage).
2. At `/checkout` they give name, mobile number, address and city. Email and
   notes are optional. Payment is cash on delivery.
3. The browser sends handles and quantities to `POST /api/orders`. The server
   checks every field, **recomputes every price** from `src/data/prices.ts`
   (prices from the browser are ignored), gives the order a number such as
   `BS-261225-7KQ4`, and delivers it to the house.
4. The customer sees a confirmation page with the order number. The house
   calls them to confirm, ships, and collects the cash.

### Where orders are delivered

Set at least one of these on the host, or orders are **refused** in production,
so no customer is ever told "order placed" when nobody will see it:

| Variable | What it does |
| --- | --- |
| `RESEND_API_KEY`, `ORDER_EMAIL_TO`, `ORDER_EMAIL_FROM` | Emails each order through [Resend](https://resend.com). The sender must be on a domain verified in Resend. |
| `ORDER_WEBHOOK_URL` | POSTs each order as JSON, e.g. to a Google Sheet (Apps Script), Zapier or Make. |
| `SAVE_ORDERS_TO_DISK=1` | Writes `orders/<number>.json`. Always on in development; only useful in production on a server with a lasting disk. |

All variables are listed in [`.env.example`](.env.example). Copy it to
`.env.local` for development. Never commit real keys.

## Deploying

The simplest route is [Vercel](https://vercel.com):

1. Push this folder to a GitHub repository.
2. In Vercel, **Add New → Project**, import the repository and keep the
   defaults (it detects Next.js).
3. Add the order variables above under **Settings → Environment Variables**.
4. Deploy, then add your domain under **Settings → Domains** and follow the
   DNS records it shows at your domain registrar.

Any Node host works too: `npm run build && npm start`.

## Where things are

| Path | What |
| --- | --- |
| `src/app/` | Routes: home, `products/[handle]`, `collections`, `collections/[handle]`, `fragrance-library`, `scent-studio`, `pages/our-story`, `search`, `cart`, `checkout`, `order/confirmed`, `api/orders`, `api/newsletter`. |
| `src/data/` | The brand: fragrances, notes, collections, copy, prices, and the generated image manifests. |
| `src/lib/` | Catalogue, bag (`cart.tsx`, `cart-lines.ts`), orders (`orders.ts`, `order-delivery.ts`), search, Instagram. |
| `src/components/` | Header, footer, cards, gallery, bag panel, home sections, page bodies. |
| `src/styles/` | `tokens.css` (frozen design core), `brand.css` (the brand layer), `app.css`. |
| `public/` | Logos and every generated image. |
| `scripts/` | Image pipelines (see below). |

## Images

Photography is supplied in the top-level folders and turned into sized AVIF,
WebP and JPEG files in `public/`, with a manifest in `src/data/*.generated.ts`.
After adding or replacing photos, run the matching script:

| Folder | Command |
| --- | --- |
| `Hero Section Banners/` | `npm run brand:banners` |
| `Collection Images/` | `npm run brand:collections` |
| `In focus/` | `npm run brand:focus` |
| `Products/Products with notes/` | `npm run brand:cards` |
| `Products/Products with box/` | `npm run brand:boxes` |
| `Find your scent/` | `npm run brand:moods` |
| `Scent Studio/<Question>/` | `npm run brand:studio` |

## Instagram

The "See it before everyone else" section shows the three latest posts when
`INSTAGRAM_ACCESS_TOKEN` is set (Instagram API with Instagram Login; Business
or Creator account). Without it, the pinned posts in
`src/data/instagram-posts.ts` are shown.
