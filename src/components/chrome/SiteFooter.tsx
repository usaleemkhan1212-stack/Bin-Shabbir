"use client";

import { ArrowUpRight } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Link } from "~/components/ui/Link";

import { Logotype } from "~/components/chrome/Logo";
import { BRAND, FOOTER_GROUPS, NEWSLETTER } from "~/data/brand";
import { whatsappUrl } from "~/lib/orders";

type NewsletterResult = { status: "subscribed" | "unconfigured" | "invalid"; message: string };

/**
 * Newsletter sign-up.
 *
 * The form posts to `/api/newsletter`, which only reports success when a real
 * list endpoint is configured. Until one is, it says so plainly instead of
 * showing a confirmation for a subscription that did not happen.
 */
function Newsletter() {
  const [result, setResult] = useState<NewsletterResult | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        body: new FormData(event.currentTarget),
      });
      setResult((await response.json()) as NewsletterResult);
    } catch {
      setResult({ status: "invalid", message: "That did not go through. Please try again shortly." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md">
      <h2 className="type-title text-paper text-[1.25rem]">{NEWSLETTER.heading}</h2>
      <p className="text-paper/65 mt-4 text-sm leading-relaxed">{NEWSLETTER.body}</p>

      <form method="post" action="/api/newsletter" onSubmit={onSubmit} className="mt-8">
        <div className="border-paper/30 focus-within:border-paper flex items-center border-b transition-colors">
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="your@email.com"
            className="text-paper placeholder:text-paper/40 w-full border-0 bg-transparent px-0 py-3 text-base shadow-none sm:text-sm outline-none"
          />
          <button
            type="submit"
            disabled={busy}
            className="type-eyebrow text-paper hover:text-champagne shrink-0 py-3 ps-4 transition-colors disabled:opacity-50"
          >
            {busy ? "Sending" : NEWSLETTER.cta}
          </button>
        </div>
      </form>

      <p aria-live="polite" className="text-paper/65 mt-3 min-h-5 text-xs">
        {result ? result.message : null}
      </p>
    </div>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-forest-deep text-paper mt-auto">
      <div className="shell py-20 sm:py-24">
        <div className="mb-16 flex justify-center sm:mb-20">
          <Logotype tone="champagne" className="h-16 sm:h-20" />
        </div>

        <div className="border-paper/12 grid gap-14 border-t pt-16 lg:grid-cols-[1.1fr_1fr]">
          <Newsletter />

          <div className="grid gap-10 sm:grid-cols-3">
            {FOOTER_GROUPS.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h3 className="type-eyebrow text-champagne/80">{group.title}</h3>
                <ul className="mt-6 flex flex-col gap-3">
                  {group.links.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="text-paper/70 hover:text-paper text-sm transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <div>
              <h3 className="type-eyebrow text-champagne/80">Connect</h3>
              <ul className="mt-6 flex flex-col gap-3">
                <li>
                  <a
                    href={whatsappUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="text-paper/70 hover:text-paper inline-flex items-center gap-1 text-sm transition-colors"
                  >
                    WhatsApp
                    <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <span className="text-paper/45 text-sm">{BRAND.whatsappDisplay}</span>
                </li>
                <li>
                  <a
                    href={BRAND.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="text-paper/70 hover:text-paper inline-flex items-center gap-1 text-sm transition-colors"
                  >
                    Instagram
                    <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <span className="text-paper/45 text-sm">{BRAND.instagramHandle}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="border-paper/12 mt-16 flex flex-col gap-6 border-t pt-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="type-eyebrow text-champagne">{BRAND.tagline}</p>
            <p className="text-paper/50 mt-3 max-w-xs text-xs leading-relaxed">{BRAND.signature}</p>
          </div>

          <div className="text-paper/50 flex flex-col gap-2 text-xs sm:items-end">
            <p>
              © {year} {BRAND.name}. Made in {BRAND.origin}.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
