"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthForm } from "@/components/AuthForm";
import { PageIntro, useSitePrefs } from "@/components/SitePrefs";
import { isLocalDemoLoginEnabled } from "@/lib/client-auth";

export default function ConnexionPage() {
  const { t } = useSitePrefs();
  const [showDemo, setShowDemo] = useState(false);

  useEffect(() => {
    setShowDemo(isLocalDemoLoginEnabled());
  }, []);

  return (
    <section className="hero page-head auth-page">
      <PageIntro title="loginTitle" lead="loginLead" />
      <AuthForm mode="login" />
      <p>
        {t("loginNoAccount")} <Link href="/inscription">{t("register")}</Link>
      </p>
      {showDemo ? <p className="muted">{t("loginDemo")}</p> : null}
    </section>
  );
}
