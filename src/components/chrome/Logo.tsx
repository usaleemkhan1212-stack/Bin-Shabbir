import { Link } from "~/components/ui/Link";

import { BRAND_ASSETS } from "~/data/fragrance-assets";
import { BRAND } from "~/data/brand";
import { cx } from "~/lib/cx";

/**
 * The official lock-up, extracted from the supplied Illustrator sheet by
 * `npm run brand:logo`. The artwork is forest green, so on dark grounds it is
 * tinted through its own alpha mask rather than swapped for a second file.
 */
export function Logotype({
  className,
  tone = "ink",
}: {
  className?: string;
  tone?: "ink" | "paper" | "champagne";
}) {
  if (tone === "ink") {
    return (
      <img
        src={BRAND_ASSETS.logotype}
        alt={BRAND.name}
        width={286}
        height={129}
        className={cx("h-auto w-auto", className)}
      />
    );
  }

  // The logo's own alpha, filled with the chosen colour.
  return (
    <span
      role="img"
      aria-label={BRAND.name}
      className={cx("block", className)}
      style={{
        aspectRatio: "286 / 129",
        backgroundColor: tone === "paper" ? "var(--color-paper)" : "var(--color-champagne)",
        maskImage: `url(${BRAND_ASSETS.logotype})`,
        WebkitMaskImage: `url(${BRAND_ASSETS.logotype})`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );
}

/** The calligraphy medallion on its own. */
export function Logomark({ className }: { className?: string }) {
  return (
    <img
      src={BRAND_ASSETS.logomark}
      alt=""
      aria-hidden="true"
      width={92}
      height={129}
      className={cx("h-auto w-auto", className)}
    />
  );
}

export function LogoLink({ className, tone }: { className?: string; tone?: "ink" | "paper" }) {
  return (
    <Link
      to="/"
      aria-label={`${BRAND.name} — home`}
      className="inline-flex shrink-0 items-center rounded-sm"
    >
      <Logotype tone={tone} className={cx("h-11 sm:h-14", className)} />
    </Link>
  );
}
