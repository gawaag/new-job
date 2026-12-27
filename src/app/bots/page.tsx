import { BotsSearchClient } from "@/components/BotsSearchClient";
import { PageIntro } from "@/components/SitePrefs";

export const metadata = { title: "Recherche" };

export default function BotsPage() {
  return (
    <section className="hero page-head bots-page">
      <PageIntro title="searchTitle" lead="searchLead" />
      <BotsSearchClient />
    </section>
  );
}
