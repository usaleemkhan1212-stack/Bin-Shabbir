"use client";

import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { Link, NavLink } from "~/components/ui/Link";

import { LogoLink, Logotype } from "~/components/chrome/Logo";
import { BRAND, NAV_LEFT, NAV_LINKS, NAV_RIGHT } from "~/data/brand";
import { useScrolled } from "~/hooks/use-scrolled";
import { useCart } from "~/lib/cart";
import {
  MOBILE_NAV_DRAWER_ID,
  closeMobileNavDrawer,
  openMobileNavDrawer,
} from "~/lib/cart-drawer";
import { cx } from "~/lib/cx";
import type { StorefrontMode } from "~/lib/mode";
import { whatsappUrl } from "~/lib/orders";

const ICON_BUTTON =
  "inline-flex h-11 w-11 items-center justify-center text-ink transition-opacity hover:opacity-60";

/** Bag trigger with the live item count. Opens the bag panel. */
function CartButton() {
  const { totalQuantity, openDrawer } = useCart();
  const label = totalQuantity === 1 ? "Cart, 1 item" : `Cart, ${totalQuantity} items`;

  return (
    <Link
      to="/cart"
      aria-label={label}
      className={cx(ICON_BUTTON, "relative")}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        openDrawer();
      }}
    >
      <ShoppingBag size={19} strokeWidth={1.5} aria-hidden="true" />
      {totalQuantity > 0 ? (
        <span
          aria-hidden="true"
          className="bg-ink text-paper absolute top-1.5 right-0.5 min-w-4 px-1 text-[10px] leading-4 font-medium tabular-nums"
        >
          {totalQuantity > 99 ? "99+" : totalQuantity}
        </span>
      ) : null}
    </Link>
  );
}

/**
 * While no store is connected there is nothing to put in a bag, so the cart
 * control is replaced by a quiet text link rather than a button that cannot
 * work. On wide screens the nav already carries Scent Studio, so it hides.
 */
function PreviewMarker() {
  return (
    <Link
      to="/scent-studio"
      className="type-eyebrow text-ink hover:text-gold-ink hidden whitespace-nowrap transition-colors sm:inline-flex lg:hidden"
    >
      Find your scent
    </Link>
  );
}

function navLinkClass({ isActive }: { isActive: boolean }) {
  return cx(
    "relative py-2 text-[11px] font-medium tracking-[0.2em] whitespace-nowrap uppercase transition-colors duration-300",
    "after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-500",
    isActive ? "text-ink after:scale-x-100" : "text-ink-soft hover:text-ink after:scale-x-0 hover:after:scale-x-100",
  );
}

function NavGroup({ links, label }: { links: { label: string; to: string }[]; label: string }) {
  return (
    <nav aria-label={label} className="hidden items-center gap-6 lg:flex xl:gap-8">
      {links.map((link) => (
        <NavLink key={link.to} to={link.to} className={navLinkClass}>
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}

/**
 * A quiet, full-width bar: shopping links on the left, the logo in the centre,
 * the house (Scent Studio, Our Story) and actions on the right. It gains a
 * hairline and a little opacity once the page scrolls under it.
 */
export function SiteHeader({ mode }: { mode: StorefrontMode }) {
  const scrolled = useScrolled(16);

  return (
    <>
      <header
        className={cx(
          "sticky top-0 z-40 border-b transition-colors duration-500",
          scrolled ? "border-border bg-paper/92 backdrop-blur-md" : "bg-paper border-transparent",
        )}
      >
        <div>
          <div className="shell grid h-[4.5rem] grid-cols-[1fr_auto_1fr] items-center gap-4 sm:h-[5.5rem]">
            <div className="flex items-center justify-start">
              <button
                type="button"
                aria-label="Open menu"
                aria-haspopup="dialog"
                onClick={openMobileNavDrawer}
                className={cx(ICON_BUTTON, "-ms-3 lg:hidden")}
              >
                <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
              </button>
              <NavGroup links={NAV_LEFT} label="Shop" />
            </div>

            <LogoLink />

            <div className="flex items-center justify-end gap-6 xl:gap-8">
              <NavGroup links={NAV_RIGHT} label="The house" />
            {mode === "live" ? (
              <>
                <Link
                  to="/search"
                  aria-label="Search"
                  className={ICON_BUTTON}
                >
                  <Search size={19} strokeWidth={1.5} aria-hidden="true" />
                </Link>
                <CartButton />
              </>
            ) : (
              <PreviewMarker />
            )}
            </div>
          </div>
        </div>
      </header>

      <MobileNav mode={mode} />
    </>
  );
}

function MobileNav({ mode }: { mode: StorefrontMode }) {
  return (
    <dialog
      id={MOBILE_NAV_DRAWER_ID}
      aria-label="Menu"
      className="drawer-left bg-paper fixed inset-y-0 start-0 m-0 h-full max-h-none w-[min(24rem,90vw)] max-w-none overflow-hidden p-0"
    >
      <div className="flex h-full flex-col">
        <div className="border-border flex h-18 items-center justify-between border-b px-6">
          <Logotype className="h-9" />
          <button
            type="button"
            aria-label="Close menu"
            onClick={closeMobileNavDrawer}
            className={ICON_BUTTON}
          >
            <X size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6 py-10">
          <ul className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  onClick={closeMobileNavDrawer}
                  className="type-title text-ink border-border block border-b py-4 text-[1.05rem]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-col gap-5">
            <Link
              to="/fragrance-library"
              onClick={closeMobileNavDrawer}
              className="type-eyebrow text-ink-soft hover:text-ink"
            >
              Fragrance Library
            </Link>
            {mode === "live" ? (
              <>
                <Link
                  to="/search"
                  onClick={closeMobileNavDrawer}
                  className="type-eyebrow text-ink-soft hover:text-ink"
                >
                  Search
                </Link>
              </>
            ) : null}
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noreferrer"
              className="type-eyebrow text-ink-soft hover:text-ink"
            >
              WhatsApp {BRAND.whatsappDisplay}
            </a>
            <a
              href={BRAND.instagram}
              target="_blank"
              rel="noreferrer"
              className="type-eyebrow text-ink-soft hover:text-ink"
            >
              Instagram {BRAND.instagramHandle}
            </a>
          </div>
        </nav>

        <p className="type-eyebrow text-gold-ink border-border border-t px-6 py-6">
          {BRAND.tagline}
        </p>
      </div>
    </dialog>
  );
}
