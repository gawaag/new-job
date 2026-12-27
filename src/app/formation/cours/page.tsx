import { Suspense } from "react";
import { FormationCourseClient } from "@/components/formation/FormationCourseClient";
import { CopyText } from "@/components/SitePrefs";

export const metadata = { title: "Cours" };

export default function FormationCoursePage() {
  return (
    <section className="hero page-head">
      <Suspense fallback={<p className="muted"><CopyText k="courseLoading" /></p>}>
        <FormationCourseClient />
      </Suspense>
    </section>
  );
}
