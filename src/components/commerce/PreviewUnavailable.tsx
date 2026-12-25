import { ButtonLink } from "~/components/ui/Button";

/**
 * Shown on the pages that only exist once a store is connected — cart, search
 * and account. It states plainly that the feature is absent rather than
 * rendering an empty cart or a search box that returns nothing.
 */
export function PreviewUnavailable({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <main id="main-content" tabIndex={-1} className="shell flex-1 py-24 sm:py-32">
      <p className="type-eyebrow text-ink-faint">Not available yet</p>
      <h1 className="type-display-xl text-forest mt-5 max-w-2xl">{title}</h1>
      <p className="prose-editorial mt-6">{body}</p>

      <div className="mt-10 flex flex-wrap gap-3">
        <ButtonLink to="/collections/all" size="lg">
          Explore the collection
        </ButtonLink>
        <ButtonLink to="/scent-studio" variant="outline" size="lg">
          Find your scent
        </ButtonLink>
      </div>
    </main>
  );
}
