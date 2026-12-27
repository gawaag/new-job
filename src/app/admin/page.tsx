"use client";

import Link from "next/link";
import { PageIntro, useSitePrefs } from "@/components/SitePrefs";

export default function AdminPage() {
  const { t } = useSitePrefs();
  return (
    <section className="hero page-head">
      <PageIntro title="adminTitle" lead="adminLead" eyebrow={false} />
      <Link className="btn" href="/bots">
        {t("adminOpen")}
      </Link>
    </section>
  );
}
