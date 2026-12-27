"use client";

import { AdminSupportClient } from "@/components/AdminSupportClient";
import { PageIntro } from "@/components/SitePrefs";

export default function AdminPage() {
  return (
    <section className="hero page-head">
      <PageIntro title="adminTitle" lead="adminLead" eyebrow={false} />
      <AdminSupportClient />
    </section>
  );
}
