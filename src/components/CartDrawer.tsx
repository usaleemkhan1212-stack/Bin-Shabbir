"use client";

import { ShoppingBag, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { CartLines, CartSummary } from "~/components/commerce/CartLines";
import { ButtonLink } from "~/components/ui/Button";
import { useCart } from "~/lib/cart";
import { cx } from "~/lib/cx";

/**
 * The bag: slides in from the right whenever something is added, or the bag
 * icon is pressed. Escape, the backdrop or the close button shut it.
 */
export function CartDrawer() {
  const { lines, subtotal, delivery, total, totalQuantity, drawerOpen, closeDrawer } = useCart();
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);

  // A new page closes the bag.
  useEffect(() => {
    closeDrawer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDrawer();
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [drawerOpen, closeDrawer]);

  return (
    <div
      className={cx("fixed inset-0 z-50", drawerOpen ? "pointer-events-auto" : "pointer-events-none")}
      aria-hidden={!drawerOpen}
    >
      <div
        onClick={closeDrawer}
        className={cx(
          "bg-ink/35 absolute inset-0 transition-opacity duration-300",
          drawerOpen ? "opacity-100" : "opacity-0",
        )}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your bag"
        inert={!drawerOpen}
        className={cx(
          "bg-paper absolute inset-y-0 right-0 flex w-[min(28rem,100vw)] flex-col transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          drawerOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="border-border flex h-18 items-center justify-between border-b px-6">
          <p className="type-eyebrow text-ink">
            Your bag{totalQuantity > 0 ? ` (${totalQuantity})` : ""}
          </p>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close bag"
            onClick={closeDrawer}
            className="text-ink -me-3 inline-flex size-11 items-center justify-center transition-opacity hover:opacity-60"
          >
            <X size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <ShoppingBag size={28} strokeWidth={1} className="text-ink-faint" aria-hidden="true" />
            <p className="type-title text-ink mt-6 text-[1rem]">Your bag is empty.</p>
            <p className="text-ink-soft mt-2 text-sm">Nine fragrances, one of them yours.</p>
            <ButtonLink to="/collections/all" variant="outline" className="mt-8" onClick={closeDrawer}>
              Shop all
            </ButtonLink>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <CartLines lines={lines} onNavigate={closeDrawer} />
            </div>
            <div className="border-border border-t px-6 py-6">
              <CartSummary subtotal={subtotal} delivery={delivery} total={total} />
              <ButtonLink to="/checkout" size="lg" className="mt-5 w-full" onClick={closeDrawer}>
                Checkout
              </ButtonLink>
              <ButtonLink to="/cart" variant="outline" className="mt-3 w-full" onClick={closeDrawer}>
                View bag
              </ButtonLink>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
