import { Link } from "~/components/ui/Link";

import { cx } from "~/lib/cx";

type Variant = "primary" | "outline" | "quiet";
type Size = "md" | "lg";

const BASE =
  "inline-flex items-center justify-center gap-2.5 text-[11px] font-medium tracking-[0.22em] uppercase " +
  "transition-[background-color,color,border-color,opacity] duration-500 " +
  "disabled:cursor-not-allowed disabled:opacity-45";

const VARIANTS: Record<Variant, string> = {
  primary: "border border-forest bg-forest text-paper hover:bg-forest-deep hover:border-forest-deep",
  outline: "border border-ink/80 bg-transparent text-ink hover:bg-ink hover:text-paper",
  quiet: "text-ink hover:text-gold-ink",
};

const SIZES: Record<Size, string> = {
  md: "h-11 px-7",
  lg: "h-13 px-10",
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
};

export function ButtonLink({
  to,
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: CommonProps & { to: string } & Omit<React.ComponentProps<typeof Link>, "to" | "className">) {
  return (
    <Link to={to} className={cx(BASE, VARIANTS[variant], SIZES[size], className)} {...rest}>
      {children}
    </Link>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cx(BASE, VARIANTS[variant], SIZES[size], className)} {...rest}>
      {children}
    </button>
  );
}

/** Text link with the house underline-on-hover treatment. */
export function TextLink({
  to,
  className,
  children,
}: {
  to: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      className={cx(
        "link-line text-ink",
        className,
      )}
    >
      {children}
    </Link>
  );
}
