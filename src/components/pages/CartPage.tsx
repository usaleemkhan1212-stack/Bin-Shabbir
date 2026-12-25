"use client";

import { CartLines, CartSummary } from "~/components/commerce/CartLines";
import { ButtonLink } from "~/components/ui/Button";
import { useCart } from "~/lib/cart";

export function CartPage() {
  const { lines, subtotal, delivery, total, totalQuantity, ready } = useCart();

  return (
    <main id="main-content" tabIndex={-1} className="flex-1">
      <header className="bg-linen py-14 sm:py-20">
        <div className="shell">
          <p className="type-eyebrow text-ink-faint">Your bag</p>
          <h1 className="type-display-xl text-forest mt-5">
            {!ready ? "Your bag" : totalQuantity === 0 ? "Your bag is empty." : `${totalQuantity} ${totalQuantity === 1 ? "bottle" : "bottles"}, ready when you are.`}
          </h1>
        </div>
      </header>

      <div className="shell py-14 sm:py-20">
        {!ready ? null : lines.length === 0 ? (
          <div>
            <p className="prose-editorial">Nine fragrances, one of them yours.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/collections/all">Shop all</ButtonLink>
              <ButtonLink to="/scent-studio" variant="outline">
                Find your scent
              </ButtonLink>
            </div>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
            <CartLines lines={lines} />
            <aside className="border-border h-fit border p-6 sm:p-8 lg:sticky lg:top-28">
              <CartSummary subtotal={subtotal} delivery={delivery} total={total} />
              <ButtonLink to="/checkout" size="lg" className="mt-6 w-full">
                Checkout
              </ButtonLink>
              <ButtonLink to="/collections/all" variant="quiet" className="mt-3 w-full">
                Continue shopping
              </ButtonLink>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
