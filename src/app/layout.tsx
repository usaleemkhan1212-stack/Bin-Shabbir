import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { CartDrawer } from "~/components/CartDrawer";
import { SiteFooter } from "~/components/chrome/SiteFooter";
import { SiteHeader } from "~/components/chrome/SiteHeader";
import { BRAND } from "~/data/brand";
import { CartProvider } from "~/lib/cart";
import { MODE } from "~/lib/mode";

import "~/styles/app.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.binshabbir.pk"),
  title: { default: `${BRAND.name} — The Scent Atelier`, template: `%s · ${BRAND.name}` },
  description:
    "Nine fragrances from a Pakistani house built on a family name. Find the one with your name on it.",
  icons: { icon: "/brand/logomark.svg", apple: "/brand/favicon-256.png" },
};

export const viewport: Viewport = {
  themeColor: "#FCFAF6",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Jost:wght@300..600&display=swap"
        />
      </head>
      <body className="bg-surface text-on-surface font-body flex min-h-svh flex-col antialiased">
        <a
          href="#main-content"
          className="bg-forest text-paper sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:start-4 focus-visible:top-4 focus-visible:z-50 focus-visible:px-4 focus-visible:py-2"
        >
          Skip to content
        </a>
        <CartProvider>
          <SiteHeader mode={MODE} />
          {children}
          <SiteFooter />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
