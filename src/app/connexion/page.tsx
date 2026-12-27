"use client";

import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { PageIntro, useSitePrefs } from "@/components/SitePrefs";

export default function ConnexionPage() {
  const { t } = useSitePrefs();
  return (
    <section className="hero page-head auth-page">
      <PageIntro title="loginTitle" lead="loginLead" />
      <AuthForm mode="login" />
      <p>
        {t("loginNoAccount")} <Link href="/inscription">{t("register")}</Link>
      </p>
      <p className="muted">{t("loginDemo")}</p>
    </section>
  );
}
