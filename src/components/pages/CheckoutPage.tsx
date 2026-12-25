"use client";

import { ChevronDown, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";

import { CartLines } from "~/components/commerce/CartLines";
import { ButtonLink } from "~/components/ui/Button";
import { Link } from "~/components/ui/Link";
import { useCart } from "~/lib/cart";
import { cx } from "~/lib/cx";
import { formatRupees } from "~/lib/money";
import { validateOrder, type CustomerDetails, type FieldErrors } from "~/lib/orders";

export const LAST_ORDER_KEY = "binshabbir.lastOrder";

const INPUT =
  "border-border focus:border-forest text-ink placeholder:text-ink-faint block w-full border bg-white px-4 py-3 text-base outline-none transition-colors";

function Field({
  id,
  label,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="type-eyebrow text-ink mb-2 flex items-baseline justify-between">
        {label}
        {optional ? <span className="text-ink-faint normal-case tracking-normal">Optional</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-critical mt-1.5 text-[13px]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function CheckoutPage() {
  const cart = useCart();
  // Once an order is placed the bag is emptied; keep showing what was ordered
  // until the confirmation page takes over.
  const [placed, setPlaced] = useState<Pick<typeof cart, "lines" | "subtotal" | "delivery" | "total" | "totalQuantity"> | null>(null);
  const { ready, clear } = cart;
  const { lines, subtotal, delivery, total, totalQuantity } = placed ?? cart;
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const details = Object.fromEntries(
      ["name", "phone", "email", "address", "city", "notes", "company"].map((key) => [key, String(form.get(key) ?? "")]),
    ) as CustomerDetails & { company: string };
    const payload = { ...details, lines: lines.map(({ handle, quantity }) => ({ handle, quantity })) };

    const check = validateOrder(payload);
    if (!check.ok) {
      setErrors(check.errors);
      setMessage("Please check the highlighted fields.");
      const first = Object.keys(check.errors)[0];
      if (first) document.getElementById(`checkout-${first}`)?.focus();
      return;
    }

    setBusy(true);
    setErrors({});
    setMessage(null);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as
        | { ok: true; order: { number: string; subtotal: number; delivery: number; total: number; itemCount: number; lines: unknown[] } }
        | { ok: false; message: string; errors?: FieldErrors };

      if (!result.ok) {
        setErrors(result.errors ?? {});
        setMessage(result.message);
        setBusy(false);
        return;
      }

      sessionStorage.setItem(
        LAST_ORDER_KEY,
        JSON.stringify({ ...result.order, name: check.customer.name, phone: check.customer.phone, city: check.customer.city }),
      );
      setPlaced({ lines, subtotal, delivery, total, totalQuantity });
      clear();
      router.push(`/order/confirmed?n=${encodeURIComponent(result.order.number)}`);
    } catch {
      setMessage("We could not reach the shop just now. Please check your connection and try again.");
      setBusy(false);
    }
  }

  if (ready && lines.length === 0 && !busy) {
    return (
      <main id="main-content" tabIndex={-1} className="shell flex-1 py-24">
        <p className="type-eyebrow text-ink-faint">Checkout</p>
        <h1 className="type-display-xl text-forest mt-5">Your bag is empty.</h1>
        <p className="prose-editorial mt-6">Choose a fragrance first, then come back here to order it.</p>
        <ButtonLink to="/collections/all" className="mt-10">
          Shop all
        </ButtonLink>
      </main>
    );
  }

  const describedBy = (key: keyof FieldErrors) => (errors[key] ? `checkout-${key}-error` : undefined);

  return (
    <main id="main-content" tabIndex={-1} className="flex-1">
      <header className="bg-linen py-12 sm:py-16">
        <div className="shell">
          <p className="type-eyebrow text-ink-faint">Checkout</p>
          <h1 className="type-display-xl text-forest mt-4">Cash on delivery.</h1>
          <p className="type-lede mt-4 max-w-xl">
            Tell us where to send it. You pay in cash when your order arrives.
          </p>
        </div>
      </header>

      <div className="shell grid gap-10 py-10 sm:gap-14 sm:py-20 lg:grid-cols-[1fr_24rem] lg:gap-20">
        {/* On phones the summary comes first, folded, so the total is visible before the form. */}
        <details className="bg-linen group/summary lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
            <span className="type-eyebrow text-ink flex items-center gap-2">
              Your order{ready ? ` (${totalQuantity})` : ""}
              <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true" className="transition-transform group-open/summary:rotate-180" />
            </span>
            <span className="text-ink text-base tabular-nums">{formatRupees(total)}</span>
          </summary>
          <div className="border-border border-t px-5 pt-5 pb-5">
            {ready ? <CartLines lines={lines} editable={false} /> : null}
            <dl className="mt-2 grid gap-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="text-ink tabular-nums">{formatRupees(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Delivery</dt>
                <dd className="text-ink tabular-nums">{formatRupees(delivery)}</dd>
              </div>
            </dl>
          </div>
        </details>

        <form onSubmit={onSubmit} noValidate className="grid content-start gap-6">
          <h2 className="type-title text-ink text-[1.05rem]">Delivery details</h2>

          <Field id="checkout-name" label="Full name" error={errors.name}>
            <input id="checkout-name" name="name" autoComplete="name" required className={INPUT} aria-invalid={!!errors.name} aria-describedby={describedBy("name")} />
          </Field>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field id="checkout-phone" label="Mobile number" error={errors.phone}>
              <input
                id="checkout-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0300 1234567"
                required
                className={INPUT}
                aria-invalid={!!errors.phone}
                aria-describedby={describedBy("phone")}
              />
            </Field>
            <Field id="checkout-email" label="Email" optional error={errors.email}>
              <input id="checkout-email" name="email" type="email" autoComplete="email" className={INPUT} aria-invalid={!!errors.email} aria-describedby={describedBy("email")} />
            </Field>
          </div>

          <Field id="checkout-address" label="Address" error={errors.address}>
            <textarea
              id="checkout-address"
              name="address"
              autoComplete="street-address"
              rows={3}
              placeholder="House, street, area"
              required
              className={cx(INPUT, "resize-y")}
              aria-invalid={!!errors.address}
              aria-describedby={describedBy("address")}
            />
          </Field>

          <Field id="checkout-city" label="City" error={errors.city}>
            <input id="checkout-city" name="city" autoComplete="address-level2" required className={INPUT} aria-invalid={!!errors.city} aria-describedby={describedBy("city")} />
          </Field>

          <Field id="checkout-notes" label="Order notes" optional>
            <textarea id="checkout-notes" name="notes" rows={2} placeholder="Anything we should know" className={cx(INPUT, "resize-y")} />
          </Field>

          {/* Hidden from people; bots fill it in. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label htmlFor="checkout-company">Company</label>
            <input id="checkout-company" name="company" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="border-border border-t pt-6">
            <h2 className="type-title text-ink text-[1.05rem]">Payment</h2>
            <div className="border-forest bg-paper mt-4 flex items-start gap-3 border p-4">
              <span aria-hidden="true" className="border-forest mt-1 grid size-4 place-items-center rounded-full border">
                <span className="bg-forest size-2 rounded-full" />
              </span>
              <div>
                <p className="text-ink text-sm font-medium">Cash on delivery</p>
                <p className="text-ink-soft mt-1 text-[13px] leading-relaxed">
                  Pay {lines.length ? formatRupees(total) : ""} in cash when your order arrives. We will call
                  this number to confirm your order before it is sent.
                </p>
              </div>
            </div>
          </div>

          {message ? (
            <p role="alert" className="text-critical text-sm">
              {errors.lines ?? message}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy || !ready}
            className="bg-forest text-paper hover:bg-forest-deep inline-flex h-14 w-full items-center justify-center gap-2.5 text-[11px] font-medium tracking-[0.22em] uppercase transition-colors disabled:opacity-50"
          >
            <Lock size={13} strokeWidth={1.5} aria-hidden="true" />
            {busy ? "Placing your order…" : `Place order${lines.length ? ` · ${formatRupees(total)}` : ""}`}
          </button>
          <p className="text-ink-faint -mt-2 text-center text-[12px]">
            Changed your mind?{" "}
            <Link to="/cart" className="link-line text-ink-soft">
              Edit your bag
            </Link>
          </p>
        </form>

        <aside className="hidden lg:order-last lg:block">
          <div className="bg-linen p-6 sm:p-8 lg:sticky lg:top-28">
            <h2 className="type-eyebrow text-ink">
              Your order{ready ? ` (${totalQuantity})` : ""}
            </h2>
            <div className="mt-6">{ready ? <CartLines lines={lines} editable={false} /> : null}</div>
            <dl className="border-border mt-2 grid gap-2 border-t pt-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="text-ink tabular-nums">{formatRupees(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Delivery</dt>
                <dd className="text-ink tabular-nums">{formatRupees(delivery)}</dd>
              </div>
              <div className="border-border mt-2 flex items-baseline justify-between border-t pt-4">
                <dt className="type-eyebrow text-ink">Total</dt>
                <dd className="text-ink text-lg tabular-nums">{formatRupees(total)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </main>
  );
}
