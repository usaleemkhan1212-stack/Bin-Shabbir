import type { Metadata } from "next";

import { CollectionsPage } from "~/components/pages/CollectionsPage";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Three collections — She Who Leaves a Mark, Built to Be Remembered, and Beyond Definition.",
};

export default function Page() {
  return <CollectionsPage />;
}
