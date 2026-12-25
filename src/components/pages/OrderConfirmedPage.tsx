"use client";

import { Check } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { ButtonLink } from "~/components/ui/Button";
import { formatRupees } from "~/lib/money";

type LastOrder = {
  number: string;
  subtotal: number;
  delivery: number;
  total: number;
  itemCount: number;
  name: string;
  phone: string;
  city: string;
  lines: { name: string; quantity: number; lineTotal: number }[];
};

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
          <Check size={20} strokeWidth={1.5} aria-hidden="true" />
        </span>
        <p className="type-eyebrow text-gold-ink mt-8">Order placed</p>
        <h1 className="type-display-xl text-forest mt-4">
          {order ? `Thank you, ${order.name.split(" ")[0]}.` : "Thank you."}
        </h1>
        {number ? (
          <p className="text-ink mt-6 text-lg">
            Your order number is <strong className="font-medium tabular-nums">{number}</strong>.
          </p>
        ) : null}
        <p className="prose-editorial mt-4">
          We will call {order ? order.phone.replace(/^\+92/, "0") : "you"} to confirm your order before it is
          sent. Please keep {order ? formatRupees(order.total) : "the total"} ready in cash for delivery.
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
                <span className="text-ink-soft">Delivery</span>
                <span className="text-ink tabular-nums">{formatRupees(order.delivery)}</span>
              </li>
            </ul>
            <div className="border-border mt-5 flex items-baseline justify-between border-t pt-5">
              <span className="type-eyebrow text-ink">To pay on delivery</span>
              <span className="text-ink text-lg tabular-nums">{formatRupees(order.total)}</span>
            </div>
          </div>
        ) : null}

        <div className="mt-12 flex flex-wrap gap-3">
          <ButtonLink to="/">Back to the house</ButtonLink>
          <ButtonLink to="/pages/our-story" variant="outline">
            Our story
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
