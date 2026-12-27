import { AuthGate } from "@/components/AuthGate";
import { DashboardClient } from "@/components/DashboardClient";
import { PageIntro } from "@/components/SitePrefs";

export const metadata = { title: "Tableau de bord" };

export default function DashboardPage() {
  return (
    <section className="hero page-head">
      <PageIntro title="dashboardTitle" lead="dashboardLead" />
      <AuthGate>
        <DashboardClient />
      </AuthGate>
    </section>
  );
}
