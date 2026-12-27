import { Suspense } from "react";
import { FormationActivityClient } from "@/components/formation/FormationActivityClient";
import { CopyText } from "@/components/SitePrefs";

export const metadata = { title: "Leçon" };

export default function FormationActivityPage() {
  return (
    <section className="hero page-head">
      <Suspense fallback={<p className="muted"><CopyText k="lessonLoading" /></p>}>
        <FormationActivityClient />
      </Suspense>
    </section>
  );
}
