import type { Metadata } from "next";
import { Suspense } from "react";

import { OrderConfirmedPage } from "~/components/pages/OrderConfirmedPage";

export const metadata: Metadata = { title: "Send your order", robots: { index: false } };

export default function Page() {
  return (
    <Suspense>
      <OrderConfirmedPage />
    </Suspense>
  );
}
