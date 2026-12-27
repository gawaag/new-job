import { AuthGate } from "@/components/AuthGate";
import { JobsClient } from "@/components/JobsClient";
import { PageIntro } from "@/components/SitePrefs";

export const metadata = { title: "Offres" };

export default function TableauPage() {
  return (
    <section className="hero page-head jobs-page">
      <PageIntro title="jobsTitle" lead="jobsLead" />
      <AuthGate>
        <JobsClient />
      </AuthGate>
    </section>
  );
}
