"use client";

import { PageIntro, useSitePrefs } from "@/components/SitePrefs";

export default function NotFound() {
  const { t } = useSitePrefs();
  return (
    <section className="hero page-head">
      <PageIntro title="notFoundTitle" eyebrow={false} />
      <p>{t("notFoundBody")}</p>
    </section>
  );
}
