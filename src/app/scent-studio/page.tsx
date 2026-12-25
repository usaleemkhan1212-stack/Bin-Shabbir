import type { Metadata } from "next";
import { Suspense } from "react";

import { ScentStudioPage } from "~/components/pages/ScentStudioPage";

export const metadata: Metadata = {
  title: "Scent Studio",
  description:
    "Four questions, and the house narrows to the fragrances that fit. No guesswork, no match percentages — just the notes and moods that line up.",
};

export default function Page() {
  return (
    <Suspense>
      <ScentStudioPage />
    </Suspense>
  );
}
