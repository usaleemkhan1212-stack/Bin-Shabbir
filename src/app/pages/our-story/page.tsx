import type { Metadata } from "next";

import { OurStoryPage } from "~/components/pages/OurStoryPage";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "A father. A son. A name. A promise. The story behind Bin Shabbir, a Pakistani fragrance house built on a family name.",
};

export default function Page() {
  return <OurStoryPage />;
}
