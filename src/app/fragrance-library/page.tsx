import type { Metadata } from "next";
import { Suspense } from "react";

import { FragranceLibraryPage } from "~/components/pages/FragranceLibraryPage";
import { loadCatalog } from "~/lib/catalog";
import { MODE } from "~/lib/mode";

export const metadata: Metadata = {
  title: "Fragrance Library",
  description: "Browse all nine Bin Shabbir fragrances by collection, mood, scent family or individual note.",
};

export default function Page() {
  return (
    <Suspense>
      <FragranceLibraryPage entries={loadCatalog()} mode={MODE} />
    </Suspense>
  );
}
