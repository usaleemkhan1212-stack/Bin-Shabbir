"use client";

import { ChevronDown, MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";

import { CartLines } from "~/components/commerce/CartLines";
import { ButtonLink } from "~/components/ui/Button";
import { Link } from "~/components/ui/Link";
import { BRAND } from "~/data/brand";
import { DELIVERY_FEES } from "~/data/prices";
import { useCart } from "~/lib/cart";
import { totalsOf } from "~/lib/cart-lines";
import { cx } from "~/lib/cx";
import { formatRupees } from "~/lib/money";
import {
  buildOrder,
  orderText,
  validateOrder,
  whatsappUrl,
  type CustomerDetails,
  type FieldErrors,
} from "~/lib/orders";

export const LAST_ORDER_KEY = "binshabbir.lastOrder";

type Area = "lahore" | "other";

const AREAS: { value: Area; label: string; fee: number }[] = [
  { value: "lahore", label: "Lahore", fee: DELIVERY_FEES.lahore },
  { value: "other", label: "Another city", fee: DELIVERY_FEES.otherCities },
];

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
  // Once an order is handed to WhatsApp the bag is emptied; keep showing what was ordered
  // until the confirmation page takes over.
  const [placed, setPlaced] = useState<Pick<typeof cart, "lines" | "subtotal" | "totalQuantity"> | null>(null);
  const { ready, clear } = cart;
  const { lines, subtotal, totalQuantity } = placed ?? cart;
  const [area, setArea] = useState<Area | null>(null);
  const [otherCity, setOtherCity] = useState("");
  const city = area === "lahore" ? "Lahore" : area === "other" ? otherCity : "";
  // Until a city is chosen there is no delivery charge to show, only the subtotal.
  const { delivery, total } = area ? totalsOf(lines, city) : { delivery: null, total: subtotal };
  const deliveryText = delivery === null ? "Choose your city" : formatRupees(delivery);
  const totalLabel = delivery === null ? "Total before delivery" : "Total";
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const details = Object.fromEntries(
      ["name", "phone", "email", "address", "notes"].map((key) => [key, String(form.get(key) ?? "")]),
    ) as CustomerDetails;
    const payload = { ...details, city, lines: lines.map(({ handle, quantity }) => ({ handle, quantity })) };

    const check = validateOrder(payload);
    if (!check.ok) {
      setErrors(check.errors);
      setMessage("Please check the highlighted fields.");
      const first = Object.keys(check.errors)[0];
      if (first) document.getElementById(`checkout-${first}`)?.focus();
      return;
    }

    const order = buildOrder(check.customer, check.lines);
    const url = whatsappUrl(orderText(order));

    setBusy(true);
    setErrors({});
    setMessage(null);

    // Keep the order first, so the next page can reopen WhatsApp if needed.
    try {
      sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify({ ...order, url }));
    } catch {
      // No storage: go straight to WhatsApp and leave the bag as it is.
      window.location.href = url;
      return;
    }

    // Must happen inside the click, or browsers block it as a pop-up. If it is
    // blocked anyway, the next page has its own WhatsApp button.
    const chat = window.open(url, "_blank");
    if (chat) chat.opener = null;

    setPlaced({ lines, subtotal, totalQuantity });
    clear();
    router.push(`/order/confirmed?n=${encodeURIComponent(order.number)}`);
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
          <h1 className="type-display-xl text-forest mt-4">Order on WhatsApp.</h1>
          <p className="type-lede mt-4 max-w-xl">
            Tell us where to send it. We write the message for you; you press Send.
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
            <span className="text-ink text-base tabular-nums">
              {formatRupees(total)}
              {delivery === null ? <span className="text-ink-soft text-[13px]"> + delivery</span> : null}
            </span>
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
                <dd className="text-ink tabular-nums">{deliveryText}</dd>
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

          <fieldset aria-describedby={area ? undefined : describedBy("city")}>
            <legend className="type-eyebrow text-ink mb-2">City</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {AREAS.map(({ value, label, fee }, index) => (
                <label
                  key={value}
                  className={cx(
                    "has-focus-visible:outline-forest flex min-h-14 cursor-pointer items-center gap-3 border bg-white px-4 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
                    area === value ? "border-forest" : "border-border hover:border-forest/50",
                  )}
                >
                  <input
                    // The first choice takes focus when no city has been given.
                    id={index === 0 && area !== "other" ? "checkout-city" : undefined}
                    type="radio"
                    name="area"
                    value={value}
                    checked={area === value}
                    onChange={() => {
                      setArea(value);
                      setErrors(({ city: _city, ...rest }) => rest);
                    }}
                    className="accent-forest size-4 shrink-0"
                  />
                  <span className="text-ink flex-1 text-base">{label}</span>
                  <span className="text-ink-soft text-[13px] whitespace-nowrap tabular-nums">Delivery {formatRupees(fee)}</span>
                </label>
              ))}
            </div>
            {area === "other" ? (
              <div className="mt-3">
                <input
                  id="checkout-city"
                  aria-label="City name"
                  placeholder="Your city"
                  autoComplete="address-level2"
                  value={otherCity}
                  onChange={(event) => {
                    setOtherCity(event.target.value);
                    setErrors(({ city: _city, ...rest }) => rest);
                  }}
                  required
                  className={INPUT}
                  aria-invalid={!!errors.city}
                  aria-describedby={describedBy("city")}
                />
              </div>
            ) : null}
            {errors.city ? (
              <p id="checkout-city-error" className="text-critical mt-1.5 text-[13px]">
                {errors.city}
              </p>
            ) : null}
          </fieldset>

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

          <Field id="checkout-notes" label="Order notes" optional>
            <textarea id="checkout-notes" name="notes" rows={2} placeholder="Anything we should know" className={cx(INPUT, "resize-y")} />
          </Field>

          <div className="border-border border-t pt-6">
            <h2 className="type-title text-ink text-[1.05rem]">How it works</h2>
            <p className="text-ink-soft mt-3 text-[14px] leading-relaxed">
              WhatsApp opens with your order already written, addressed to us at{" "}
              <span className="text-ink whitespace-nowrap">{BRAND.whatsappDisplay}</span>. Press Send, and we will
              confirm your order and payment with you in the chat.
            </p>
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
            <MessageCircle size={15} strokeWidth={1.5} aria-hidden="true" />
            {busy ? "Opening WhatsApp…" : `Order on WhatsApp${lines.length && delivery !== null ? ` · ${formatRupees(total)}` : ""}`}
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
                <dd className="text-ink tabular-nums">{deliveryText}</dd>
              </div>
              <div className="border-border mt-2 flex items-baseline justify-between border-t pt-4">
                <dt className="type-eyebrow text-ink">{totalLabel}</dt>
                <dd className="text-ink text-lg tabular-nums">{formatRupees(total)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </main>
  );
}
