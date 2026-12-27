"use client";

import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { PageIntro, useSitePrefs } from "@/components/SitePrefs";

export default function InscriptionPage() {
  const { t } = useSitePrefs();
  return (
    <section className="hero page-head auth-page">
      <PageIntro title="registerTitle" lead="registerLead" />
      <AuthForm mode="register" />
      <p>
        {t("registerHasAccount")} <Link href="/connexion">{t("login")}</Link>
      </p>
    </section>
  );
}
