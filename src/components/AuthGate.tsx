"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSitePrefs } from "@/components/SitePrefs";
import { currentAccount, ensureDemoAccounts } from "@/lib/client-auth";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { t } = useSitePrefs();
  const [ready, setReady] = useState(false);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    ensureDemoAccounts().then(() => {
      setOk(Boolean(currentAccount()));
      setReady(true);
    });
  }, []);

  if (!ready) return <p className="muted">{t("loading")}</p>;
  if (!ok) {
    return (
      <article className="card stack">
        <h2>{t("gateTitle")}</h2>
        <p>{t("gateBody")}</p>
        <div className="toolbar">
          <Link className="btn" href="/connexion">
            {t("login")}
          </Link>
          <Link className="btn secondary" href="/inscription">
            {t("register")}
          </Link>
        </div>
      </article>
    );
  }
  return <>{children}</>;
}
