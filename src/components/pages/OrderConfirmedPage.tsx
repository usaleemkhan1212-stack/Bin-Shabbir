"use client";

import { MessageCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { ButtonLink } from "~/components/ui/Button";
import { BRAND } from "~/data/brand";
import { formatRupees } from "~/lib/money";
import { whatsappUrl, type Order } from "~/lib/orders";

/** The order as checkout kept it, with its ready-written WhatsApp link. */
type LastOrder = Order & { url: string };

export function OrderConfirmedPage() {
  const params = useSearchParams();
  const number = params?.get("n") ?? "";
  const [order, setOrder] = useState<LastOrder | null>(null);

  // Arriving from the foot of the checkout form: start at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem("binshabbir.lastOrder") ?? "null") as LastOrder | null;
      if (saved && saved.number === number) setOrder(saved);
    } catch {
      /* nothing saved */
    }
  }, [number]);

  return (
    <main id="main-content" tabIndex={-1} className="flex-1">
      <div className="shell max-w-2xl py-20 sm:py-28">
        <span className="bg-forest text-paper grid size-12 place-items-center rounded-full">
          <MessageCircle size={20} strokeWidth={1.5} aria-hidden="true" />
        </span>
        <p className="type-eyebrow text-gold-ink mt-8">One last step</p>
        <h1 className="type-display-xl text-forest mt-4">
          Press Send in WhatsApp.
        </h1>
        {number ? (
          <p className="text-ink mt-6 text-lg">
            Your order number is <strong className="font-medium tabular-nums">{number}</strong>.
          </p>
        ) : null}
        <p className="prose-editorial mt-4">
          {order
            ? `${order.customer.name.split(" ")[0]}, your order is written and waiting in WhatsApp. It reaches us once you send the message, and we will confirm it with you there.`
            : "Your order reaches us once you send the message in WhatsApp, and we will confirm it with you there."}
        </p>

        <a
          href={order ? order.url : whatsappUrl()}
          target="_blank"
          rel="noreferrer"
          className="bg-forest text-paper hover:bg-forest-deep mt-8 inline-flex h-14 w-full items-center justify-center gap-2.5 px-8 text-[11px] font-medium tracking-[0.22em] uppercase transition-colors sm:w-auto"
        >
          <MessageCircle size={15} strokeWidth={1.5} aria-hidden="true" />
          Open WhatsApp
        </a>
        <p className="text-ink-faint mt-3 text-[13px]">
          Already sent it? You are done. Our WhatsApp is <span className="whitespace-nowrap">{BRAND.whatsappDisplay}</span>.
        </p>

        {order ? (
          <div className="border-border mt-10 border-t pt-6">
            <ul className="grid gap-3 text-sm">
              {order.lines.map((line) => (
                <li key={line.name} className="flex justify-between gap-4">
                  <span className="text-ink-soft">
                    {line.quantity} × {line.name}, 50 ml
                  </span>
                  <span className="text-ink tabular-nums">{formatRupees(line.lineTotal)}</span>
                </li>
              ))}
              <li className="flex justify-between gap-4">
                <span className="text-ink-soft">Delivery, {order.customer.city}</span>
                <span className="text-ink tabular-nums">{formatRupees(order.delivery)}</span>
              </li>
            </ul>
            <div className="border-border mt-5 flex items-baseline justify-between border-t pt-5">
              <span className="type-eyebrow text-ink">Total</span>
              <span className="text-ink text-lg tabular-nums">{formatRupees(order.total)}</span>
            </div>
          </div>
        ) : null}

        <div className="mt-12 flex flex-wrap gap-3">
          <ButtonLink to="/" variant="outline">
            Back to the house
          </ButtonLink>
          <ButtonLink to="/pages/our-story" variant="quiet">
            Our story
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
