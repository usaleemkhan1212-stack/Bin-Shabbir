"use client";

/**
 * Router links.
 *
 * The components were first written for React Router, whose links take
 * `to`. These adapters keep that API on top of Next's <Link>, so the markup
 * carried over unchanged.
 */

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import type { AnchorHTMLAttributes, ReactNode } from "react";

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  to: string;
  /** React Router's prefetch modes; Next prefetches links in view by itself. */
  prefetch?: "intent" | "render" | "viewport" | "none" | boolean;
  replace?: boolean;
  preventScrollReset?: boolean;
  children?: ReactNode;
};

export function Link({ to, prefetch, replace, preventScrollReset, ...rest }: LinkProps) {
  return (
    <NextLink
      href={to}
      replace={replace}
      scroll={preventScrollReset ? false : undefined}
      prefetch={prefetch === "none" || prefetch === false ? false : undefined}
      {...rest}
    />
  );
}

type NavLinkProps = Omit<LinkProps, "className"> & {
  className?: string | ((state: { isActive: boolean }) => string);
  end?: boolean;
};

/** A link that knows whether it points at the page being shown. */
export function NavLink({ className, end, to, ...rest }: NavLinkProps) {
  const pathname = usePathname() ?? "/";
  const isActive = end || to === "/" ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
  return (
    <Link
      to={to}
      aria-current={isActive ? "page" : undefined}
      className={typeof className === "function" ? className({ isActive }) : className}
      {...rest}
    />
  );
}
