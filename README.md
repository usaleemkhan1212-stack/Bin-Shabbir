# Bin Shabbir — storefront

The website of Bin Shabbir, a Pakistani fragrance house: nine fragrances in
three collections, a Scent Studio quiz, the house's story, a bag, and
ordering through **WhatsApp**.

Built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4.
There is no database and no Shopify: the catalogue lives in `src/data`, the bag
lives in the customer's browser, and each order reaches the house as a
WhatsApp message.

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

Delivery is charged once per order, by city: **Rs 200 in Lahore, Rs 300
everywhere else**. Checkout asks for the city and adds the right charge.

Both live in one file, [`src/data/prices.ts`](src/data/prices.ts) (`PRICES`
by handle, and `DELIVERY_FEES`). Cards, product pages, the bag, checkout and
the WhatsApp message all follow.

## How an order works

1. The customer adds bottles to the bag (kept in their browser's storage).
2. At `/checkout` they give name, mobile number, address and city. Email and
   notes are optional.
3. "Order on WhatsApp" opens a chat with the house (+92 307 7744468) with the
   whole order already written: number, bottles, delivery, total and address.
4. The customer presses **Send**. Until they do, the house has nothing, so
   `/order/confirmed` says so and offers the button again.
5. The house confirms the order and payment in the chat.

Nothing is stored on the website. A customer can edit the message before
sending it, so check the total against the price list when confirming.

The number is `whatsapp` in [`src/data/brand.ts`](src/data/brand.ts); the
message is `orderText` in [`src/lib/orders.ts`](src/lib/orders.ts). Orders need
no environment variables. The optional ones are in
[`.env.example`](.env.example).

## Deploying

The simplest route is [Vercel](https://vercel.com):

1. Push this folder to a GitHub repository.
2. In Vercel, **Add New → Project**, import the repository and keep the
   defaults (it detects Next.js).
3. Deploy, then add your domain under **Settings → Domains** and follow the
   DNS records it shows at your domain registrar.

Any Node host works too: `npm run build && npm start`.

## Where things are

| Path | What |
| --- | --- |
| `src/app/` | Routes: home, `products/[handle]`, `collections`, `collections/[handle]`, `fragrance-library`, `scent-studio`, `pages/our-story`, `search`, `cart`, `checkout`, `order/confirmed`, `api/newsletter`. |
| `src/data/` | The brand: fragrances, notes, collections, copy, prices, and the generated image manifests. |
| `src/lib/` | Catalogue, bag (`cart.tsx`, `cart-lines.ts`), orders and the WhatsApp message (`orders.ts`), search, Instagram. |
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
