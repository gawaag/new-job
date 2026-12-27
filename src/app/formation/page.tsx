import { FormationClient } from "@/components/FormationClient";
import { PageIntro } from "@/components/SitePrefs";

export const metadata = { title: "Formation" };

export default function FormationPage() {
  return (
    <section className="hero page-head">
      <PageIntro title="trainingTitle" lead="trainingLead" />
      <FormationClient />
    </section>
  );
}
