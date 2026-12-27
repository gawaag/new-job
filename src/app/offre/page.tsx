import { Suspense } from "react";
import { AuthGate } from "@/components/AuthGate";
import { OfferClient } from "@/components/OfferClient";
import { CopyText } from "@/components/SitePrefs";

export default function OffrePage() {
  return (
    <Suspense fallback={<p><CopyText k="offerLoading" /></p>}>
      <AuthGate>
        <OfferClient />
      </AuthGate>
    </Suspense>
  );
}
