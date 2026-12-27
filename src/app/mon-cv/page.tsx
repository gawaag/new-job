import { AuthGate } from "@/components/AuthGate";
import { ResumeEditor } from "@/components/cv/ResumeEditor";
import { PageIntro } from "@/components/SitePrefs";

export const metadata = { title: "Mon CV" };

export default function MonCvPage() {
  return (
    <section className="hero page-head">
      <PageIntro title="cvTitle" lead="cvLead" />
      <AuthGate>
        <ResumeEditor
          initialTitle=""
          initialLocation=""
          initialCountry="France"
          initialContract=""
          filename=""
          resume={null}
        />
      </AuthGate>
    </section>
  );
}
