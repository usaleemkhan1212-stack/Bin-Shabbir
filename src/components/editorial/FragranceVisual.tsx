/**
 * Editorial preview visuals.
 *
 * No product photography exists yet. Rather than grey boxes or a stand-in
 * bottle borrowed from somewhere else, each fragrance gets a composition built
 * from its own palette and the world the Master Brand Document describes for
 * it.
 *
 * Three rules hold across all nine:
 *   - Nothing depicts packaging. No bottle, cap, label or box is drawn,
 *     because nobody has seen the real ones yet.
 *   - Every composition is asymmetric and bleeds off at least one edge. A
 *     centred motif reads as an icon; a cropped one reads as art direction.
 *   - Each is layered the same way — a soft field, one dominant form, one
 *     piece of fine detail — so nine different pictures still read as one
 *     house.
 *
 * When real photography arrives, fill in `app/data/fragrance-assets.ts` (or
 * connect Shopify) and `<FragranceImage>` uses it instead. Nothing else
 * changes.
 */

import { useId } from "react";

import { assetsFor } from "~/data/fragrance-assets";
import { treatmentFor } from "~/data/product-images";
import type { Fragrance } from "~/data/types";
import type { CatalogImage } from "~/lib/catalog";
import { cx } from "~/lib/cx";

type Shape = "portrait" | "square" | "landscape" | "tall";

const ASPECT: Record<Shape, string> = {
  portrait: "aspect-[4/5]",
  square: "aspect-square",
  landscape: "aspect-[16/10]",
  tall: "aspect-[3/4.4]",
};

/** Per-fragrance CSS variables, read by the tint utilities and the motifs. */
export function paletteStyle(fragrance: Fragrance): React.CSSProperties {
  return {
    "--f-tint": fragrance.palette.tint,
    "--f-wash": fragrance.palette.wash,
    "--f-accent": fragrance.palette.accent,
    "--f-ink": fragrance.palette.ink,
  } as React.CSSProperties;
}

type MotifProps = { f: Fragrance; uid: string };

/* ── Shared pieces ──────────────────────────────────────────────────────── */

/** Soft radial field used as the base layer of several compositions. */
function Field({ uid, f, cx: x, cy: y, r }: MotifProps & { cx: number; cy: number; r: number }) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-field`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={f.palette.accent} stopOpacity="0.34" />
          <stop offset="55%" stopColor={f.palette.accent} stopOpacity="0.12" />
          <stop offset="100%" stopColor={f.palette.accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${uid}-field)`} />
    </>
  );
}

/* ── The nine ───────────────────────────────────────────────────────────── */

/** Almas — light through a cut stone. A radial burst cropped at the corner. */
function Almas({ f, uid }: MotifProps) {
  const rays = [-62, -38, -14, 10, 34].map((degrees) => {
    const angle = (degrees * Math.PI) / 180;
    return {
      x: Math.round((300 + Math.cos(angle) * 420) * 100) / 100,
      y: Math.round((132 + Math.sin(angle) * 420) * 100) / 100,
    };
  });

  return (
    <g>
      <Field f={f} uid={uid} cx={300} cy={132} r={250} />
      {rays.map((ray, index) => (
        <line
          key={index}
          x1={300}
          y1={132}
          x2={ray.x}
          y2={ray.y}
          stroke={f.palette.accent}
          strokeWidth={index === 2 ? 1.6 : 0.7}
          opacity={index === 2 ? 0.75 : 0.4}
        />
      ))}
      {/* A cut stone, faceted, sitting low and left. */}
      <path d="M42 372 L126 318 L210 372 L126 470 Z" fill={f.palette.ink} opacity="0.13" />
      <path
        d="M42 372 L126 318 L210 372 L126 470 Z M42 372 H210 M126 318 V470"
        fill="none"
        stroke={f.palette.ink}
        strokeWidth="1.2"
        opacity="0.5"
      />
      <circle cx={300} cy={132} r="5" fill={f.palette.ink} opacity="0.8" />
    </g>
  );
}

/** Zulaikha — a throne read as rising light. Arcs off both edges. */
function Zulaikha({ f, uid }: MotifProps) {
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-arc`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={f.palette.accent} stopOpacity="0.3" />
          <stop offset="100%" stopColor={f.palette.accent} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {[300, 228, 156].map((radius, index) => (
        <path
          key={radius}
          d={`M${168 - radius} 392 A ${radius} ${radius} 0 0 1 ${168 + radius} 392 Z`}
          fill={`url(#${uid}-arc)`}
          stroke={f.palette.accent}
          strokeWidth={index === 2 ? 1.5 : 0.7}
          strokeOpacity={index === 2 ? 0.8 : 0.4}
        />
      ))}
      <rect x="0" y="390" width="400" height="3.5" fill={f.palette.ink} opacity="0.55" />
      <circle cx="286" cy="366" r="22" fill={f.palette.accent} opacity="0.5" />
      <circle cx="286" cy="366" r="22" fill="none" stroke={f.palette.ink} strokeWidth="1" opacity="0.45" />
    </g>
  );
}

/** Dilkash — rose over a dune at dusk. Petals crop off the right edge. */
function Dilkash({ f, uid }: MotifProps) {
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-dune`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={f.palette.accent} stopOpacity="0.32" />
          <stop offset="100%" stopColor={f.palette.accent} stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <path d="M0 352 C96 306 206 392 400 318 L400 500 L0 500 Z" fill={`url(#${uid}-dune)`} />
      <path
        d="M0 396 C104 356 214 424 400 368"
        fill="none"
        stroke={f.palette.ink}
        strokeWidth="1.1"
        opacity="0.45"
      />
      {[-28, 16, 60].map((rotation, index) => (
        <ellipse
          key={rotation}
          cx={286}
          cy={186}
          rx={70}
          ry={148}
          transform={`rotate(${rotation} 286 186)`}
          fill={f.palette.accent}
          fillOpacity={index === 1 ? 0.16 : 0.07}
          stroke={f.palette.ink}
          strokeWidth={index === 1 ? 1.3 : 0.7}
          strokeOpacity={index === 1 ? 0.55 : 0.3}
        />
      ))}
      <circle cx="286" cy="186" r="6" fill={f.palette.ink} opacity="0.7" />
    </g>
  );
}

/** Fateh — one decisive diagonal, already crossing the frame. */
function Fateh({ f, uid }: MotifProps) {
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-band`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor={f.palette.accent} stopOpacity="0.1" />
          <stop offset="100%" stopColor={f.palette.accent} stopOpacity="0.34" />
        </linearGradient>
      </defs>
      <path d="M-40 500 L188 -20 L300 -20 L72 500 Z" fill={`url(#${uid}-band)`} />
      {[0, 1, 2, 3].map((index) => (
        <line
          key={index}
          x1={120 + index * 54}
          y1={520}
          x2={348 + index * 54}
          y2={-20}
          stroke={f.palette.ink}
          strokeWidth={index === 0 ? 1.5 : 0.6}
          opacity={index === 0 ? 0.5 : 0.22}
        />
      ))}
      <circle cx="352" cy="92" r="104" fill="none" stroke={f.palette.accent} strokeWidth="1.4" opacity="0.6" />
      <path d="M0 500 L0 404 L82 500 Z" fill={f.palette.ink} opacity="0.16" />
    </g>
  );
}

/** Kohsar — altitude. A ridge under bands of still air. */
function Kohsar({ f, uid }: MotifProps) {
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-ridge`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={f.palette.accent} stopOpacity="0.4" />
          <stop offset="100%" stopColor={f.palette.accent} stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <circle cx="298" cy="128" r="44" fill="none" stroke={f.palette.accent} strokeWidth="1.3" opacity="0.7" />
      <path d="M-20 500 L104 236 L188 338 L268 196 L420 500 Z" fill={`url(#${uid}-ridge)`} />
      <path
        d="M-20 500 L104 236 L188 338 L268 196 L420 500"
        fill="none"
        stroke={f.palette.ink}
        strokeWidth="1.3"
        opacity="0.5"
      />
      {[286, 322, 358].map((y, index) => (
        <rect
          key={y}
          x="0"
          y={y}
          width="400"
          height={index === 1 ? 10 : 5}
          fill={f.palette.tint}
          opacity={0.72 - index * 0.14}
        />
      ))}
    </g>
  );
}

/** Karwan — layered ground, and one track across it. */
function Karwan({ f, uid }: MotifProps) {
  const strata = [
    { y: 250, h: 58, o: 0.3 },
    { y: 308, h: 34, o: 0.16 },
    { y: 342, h: 72, o: 0.36 },
    { y: 414, h: 26, o: 0.12 },
    { y: 440, h: 60, o: 0.26 },
  ];

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={f.palette.accent} stopOpacity="0.16" />
          <stop offset="100%" stopColor={f.palette.accent} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="400" height="250" fill={`url(#${uid}-sky)`} />
      {strata.map((band) => (
        <rect key={band.y} x="0" y={band.y} width="400" height={band.h} fill={f.palette.accent} opacity={band.o} />
      ))}
      <path d="M0 250 H400" stroke={f.palette.ink} strokeWidth="1.2" opacity="0.4" />
      <path
        d="M-10 452 C120 380 170 300 344 150"
        fill="none"
        stroke={f.palette.ink}
        strokeWidth="1.2"
        strokeDasharray="6 10"
        opacity="0.6"
      />
      <circle cx="344" cy="150" r="7" fill={f.palette.ink} opacity="0.75" />
    </g>
  );
}

/** Laila Majnu — two forms that cannot be separated. */
function LailaMajnu({ f, uid }: MotifProps) {
  return (
    <g>
      <defs>
        <clipPath id={`${uid}-left`}>
          <circle cx="146" cy="214" r="178" />
        </clipPath>
      </defs>
      <circle cx="146" cy="214" r="178" fill={f.palette.accent} opacity="0.17" />
      <circle cx="286" cy="330" r="178" fill={f.palette.ink} opacity="0.12" />
      {/* The overlap, drawn once more so the two reading as one is the point. */}
      <g clipPath={`url(#${uid}-left)`}>
        <circle cx="286" cy="330" r="178" fill={f.palette.ink} opacity="0.2" />
      </g>
      <circle cx="146" cy="214" r="178" fill="none" stroke={f.palette.accent} strokeWidth="1.4" opacity="0.65" />
      <circle cx="286" cy="330" r="178" fill="none" stroke={f.palette.ink} strokeWidth="1.1" opacity="0.45" />
      <line x1="216" y1="40" x2="216" y2="500" stroke={f.palette.ink} strokeWidth="0.7" opacity="0.35" />
    </g>
  );
}

/** Naqsh — a seal pressed into a ruled field. */
function Naqsh({ f, uid }: MotifProps) {
  const rules = Array.from({ length: 26 }, (_, index) => 30 + index * 18);

  return (
    <g>
      {rules.map((y) => (
        <line key={y} x1="0" y1={y} x2="400" y2={y} stroke={f.palette.accent} strokeWidth="0.7" opacity="0.4" />
      ))}
      {/* The seal knocks the rules out, so it reads as pressed rather than laid on top. */}
      <circle cx="252" cy="276" r="128" fill={f.palette.tint} />
      <circle cx="252" cy="276" r="128" fill={f.palette.accent} opacity="0.2" />
      <circle cx="252" cy="276" r="128" fill="none" stroke={f.palette.ink} strokeWidth="1.4" opacity="0.6" />
      <circle cx="252" cy="276" r="106" fill="none" stroke={f.palette.ink} strokeWidth="0.6" opacity="0.35" />
      <path
        d="M252 194 C300 236 300 316 252 358 C204 316 204 236 252 194 Z"
        fill="none"
        stroke={f.palette.ink}
        strokeWidth="1.2"
        opacity="0.65"
      />
      <circle cx="252" cy="276" r="5" fill={f.palette.ink} opacity="0.8" />
    </g>
  );
}

/** Zarkash — a weave, crossed by something that does not belong to it. */
function Zarkash({ f, uid }: MotifProps) {
  const warp = [36, 96, 156, 216, 276, 336];
  const weft = [70, 140, 210, 280, 350, 420];

  return (
    <g>
      {warp.map((x, index) => (
        <rect
          key={x}
          x={x}
          y="0"
          width={index % 2 === 0 ? 26 : 12}
          height="500"
          fill={f.palette.accent}
          opacity={index % 2 === 0 ? 0.18 : 0.1}
        />
      ))}
      {weft.map((y, index) => (
        <rect
          key={y}
          x="0"
          y={y}
          width="400"
          height={index % 2 === 0 ? 20 : 10}
          fill={f.palette.ink}
          opacity={index % 2 === 0 ? 0.1 : 0.06}
        />
      ))}
      <circle cx="108" cy="356" r="152" fill={f.palette.accent} opacity="0.22" />
      <circle cx="108" cy="356" r="152" fill="none" stroke={f.palette.ink} strokeWidth="1.4" opacity="0.5" />
      <circle cx="108" cy="356" r="118" fill="none" stroke={f.palette.ink} strokeWidth="0.6" opacity="0.3" />
    </g>
  );
}

const MOTIFS: Record<string, (props: MotifProps) => React.JSX.Element> = {
  almas: Almas,
  zulaikha: Zulaikha,
  dilkash: Dilkash,
  fateh: Fateh,
  kohsar: Kohsar,
  karwan: Karwan,
  "laila-majnu": LailaMajnu,
  naqsh: Naqsh,
  zarkash: Zarkash,
};

/**
 * The drawn composition for one fragrance. Decorative: the fragrance's name
 * and details are always present as real text beside it, so this carries no
 * information of its own and is hidden from assistive technology.
 */
export function FragranceMotif({
  fragrance,
  shape = "portrait",
  showNumber = false,
  className,
}: {
  fragrance: Fragrance;
  shape?: Shape;
  showNumber?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const Motif = MOTIFS[fragrance.handle] ?? Naqsh;

  return (
    <div
      aria-hidden="true"
      style={paletteStyle(fragrance)}
      className={cx("tint-wash relative overflow-hidden", ASPECT[shape], className)}
    >
      {/* The compositions are drawn on a 4:5 canvas. Portrait, tall and square
          crops keep them filling the frame; a wide crop would slice the middle
          band out of them, so landscape fits the whole drawing instead and
          lets the container's gradient carry the sides. */}
      <svg
        viewBox="0 0 400 500"
        preserveAspectRatio={shape === "landscape" ? "xMidYMid meet" : "xMidYMid slice"}
        className="absolute inset-0 h-full w-full"
      >
        <Motif f={fragrance} uid={uid} />
      </svg>

      {showNumber ? (
        <span
          className="type-eyebrow absolute top-4 left-4 tabular-nums"
          style={{ color: fragrance.palette.ink, opacity: 0.5 }}
        >
          {String(fragrance.number).padStart(2, "0")}
        </span>
      ) : null}
    </div>
  );
}

type ResolvedSource = {
  src: string;
  alt: string;
  width: number | null;
  height: number | null;
  srcset?: string;
  avif?: string;
  webp?: string;
};

/**
 * A fragrance image slot. Uses real photography the moment it exists — a
 * Shopify image first, then a file mapped in `fragrance-assets.ts` — and falls
 * back to the drawn composition until then.
 */
export function FragranceImage({
  fragrance,
  image,
  slot = "primary",
  shape = "portrait",
  sizes,
  priority = false,
  showNumber = false,
  className,
}: {
  fragrance: Fragrance;
  /** A Shopify image, when the store has one. Wins over everything else. */
  image?: CatalogImage | null;
  slot?: "hero" | "primary" | "lifestyle" | "collectionThumb";
  shape?: Shape;
  sizes?: string;
  priority?: boolean;
  showNumber?: boolean;
  className?: string;
}) {
  // Hooks run before any early return, so they are unconditional.
  const uid = useId().replace(/:/g, "");
  const Motif = MOTIFS[fragrance.handle] ?? Naqsh;
  // A fragrance photographed only once still fills every slot: the packshot
  // stands in wherever a wider or smaller crop was never supplied.
  const assets = assetsFor(fragrance.handle);
  const mapped = assets[slot] ?? assets.primary;

  // Shopify media wins when a store is connected; it serves its own responsive
  // variants from the CDN, so it carries no local srcset.
  const source: ResolvedSource | null = image
    ? {
        src: image.url,
        alt: image.altText ?? fragrance.name,
        width: image.width,
        height: image.height,
      }
    : mapped
      ? {
          src: mapped.src,
          alt: mapped.alt || fragrance.name,
          width: mapped.width,
          height: mapped.height,
          srcset: mapped.srcset,
          avif: mapped.avif,
          webp: mapped.webp,
        }
      : null;

  if (!source) {
    return (
      <FragranceMotif
        fragrance={fragrance}
        shape={shape}
        showNumber={showNumber}
        className={className}
      />
    );
  }

  const treatment = treatmentFor(fragrance.handle);

  // A transparent packshot shows the ground through it; an opaque photograph
  // covers it, so the artwork behind would only be wasted paint.
  const isCutout = !image && /\.(png|webp|avif)$/.test(source.src);

  return (
    <div
      style={isCutout ? paletteStyle(fragrance) : undefined}
      className={cx(
        "relative overflow-hidden",
        // A cut-out sits on the fragrance's tint; a photograph keeps its own
        // background, with nothing laid over it.
        isCutout ? "tint-wash" : "bg-white",
        ASPECT[shape],
        className,
      )}
    >
      {/* The drawn composition stays, quietened, behind the product. The
          packshots arrive isolated on transparency, so the fragrance's own
          artwork still reads through — the photography joins the art direction
          rather than replacing it with a rectangle. */}
      {isCutout ? (
        <svg
          viewBox="0 0 400 500"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full opacity-35"
        >
          <Motif f={fragrance} uid={uid} />
        </svg>
      ) : null}

      <picture>
        {source.avif ? <source type="image/avif" srcSet={source.avif} sizes={sizes} /> : null}
        {source.webp ? <source type="image/webp" srcSet={source.webp} sizes={sizes} /> : null}
        <img
          src={source.src}
          srcSet={source.srcset}
          alt={source.alt}
          width={source.width ?? undefined}
          height={source.height ?? undefined}
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          style={{ objectPosition: treatment.objectPosition, padding: treatment.inset }}
          className={cx(
            "absolute inset-0 h-full w-full",
            treatment.inset ? "object-contain" : "object-cover",
          )}
        />
      </picture>

      {showNumber ? (
        <span
          className="type-eyebrow absolute top-4 left-4 tabular-nums"
          style={{ color: fragrance.palette.ink, opacity: 0.5 }}
        >
          {String(fragrance.number).padStart(2, "0")}
        </span>
      ) : null}
    </div>
  );
}

/**
 * The note shown wherever a drawn composition stands in for a photograph. Used
 * once per page, not on every card.
 */
export function PhotographyPendingNote({ className }: { className?: string }) {
  return (
    <p className={cx("type-eyebrow text-ink-faint", className)}>
      Editorial preview · product photography to follow
    </p>
  );
}
