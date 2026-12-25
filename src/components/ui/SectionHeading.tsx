import { cx } from "~/lib/cx";

/**
 * The house section opener: a display headline and an optional lede, with the
 * section's own link sitting on the baseline at wide widths. Sections are not
 * numbered.
 */
export function SectionHeading({
  eyebrow,
  title,
  lede,
  action,
  align = "start",
  className,
  id,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  action?: React.ReactNode;
  align?: "start" | "center";
  className?: string;
  id?: string;
}) {
  return (
    <div
      className={cx(
        "flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "items-center text-center sm:flex-col sm:items-center",
        className,
      )}
    >
      <div className={cx("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? <p className="type-eyebrow text-gold-ink mb-5">{eyebrow}</p> : null}
        <h2 id={id} className="type-title text-ink">
          {title}
        </h2>
        {lede ? (
          <p className={cx("type-lede mt-5 max-w-xl", align === "center" && "mx-auto")}>{lede}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
