import { ButtonLink } from "~/components/ui/Button";

export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="shell w-full flex-1 py-24">
      <p className="type-eyebrow text-ink-faint">Bin Shabbir</p>
      <h1 className="type-display-xl text-forest mt-4">Not found</h1>
      <p className="prose-editorial mt-6">That page is not part of the house. Try the collections instead.</p>
      <ButtonLink to="/collections/all" variant="outline" className="mt-10">
        Explore the collection
      </ButtonLink>
    </main>
  );
}
