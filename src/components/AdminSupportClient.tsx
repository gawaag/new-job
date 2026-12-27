"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSitePrefs } from "@/components/SitePrefs";
import { currentAccount, ensureDemoAccounts, isHostedAuthEnabled, listSupportUsers, type SupportUserRow } from "@/lib/client-auth";

export function AdminSupportClient() {
  const { t } = useSitePrefs();
  const [loading, setLoading] = useState(true);
  const [accountRole, setAccountRole] = useState<"user" | "admin" | "none">("none");
  const [rows, setRows] = useState<SupportUserRow[]>([]);
  const [error, setError] = useState("");

  async function loadRows() {
    setLoading(true);
    setError("");
    try {
      await ensureDemoAccounts();
      const account = currentAccount();
      if (!account) {
        setAccountRole("none");
        setRows([]);
        return;
      }
      const role = account.role || "user";
      setAccountRole(role);
      if (role !== "admin") {
        setRows([]);
        return;
      }
      const data = await listSupportUsers();
      setRows(data);
    } catch (err) {
      setError((err as Error).message || "Impossible de charger les comptes.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadRows();
  }, []);

  if (!isHostedAuthEnabled()) {
    return (
      <article className="card stack">
        <h2>{t("supportSetupTitle")}</h2>
        <p>{t("supportSetupBody")}</p>
      </article>
    );
  }

  if (loading) return <p className="muted">{t("loading")}</p>;

  if (accountRole === "none") {
    return (
      <article className="card stack">
        <h2>{t("gateTitle")}</h2>
        <p>{t("supportNeedLogin")}</p>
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

  if (accountRole !== "admin") {
    return (
      <article className="card stack">
        <h2>{t("supportForbiddenTitle")}</h2>
        <p>{t("supportForbiddenBody")}</p>
      </article>
    );
  }

  return (
    <div className="stack">
      <div className="toolbar">
        <button className="btn secondary" type="button" onClick={() => void loadRows()}>
          {t("supportRefresh")}
        </button>
      </div>
      {error ? <p className="error">{error}</p> : null}
      <article className="card stack" style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>{t("supportColName")}</th>
              <th>{t("supportColEmail")}</th>
              <th>{t("supportColRole")}</th>
              <th>{t("supportColResume")}</th>
              <th>{t("supportColSaved")}</th>
              <th>{t("supportColManual")}</th>
              <th>{t("supportColLetters")}</th>
              <th>{t("supportColSeen")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const snap = row.support_snapshots?.[0];
              return (
                <tr key={row.id}>
                  <td>{row.name}</td>
                  <td>{row.email}</td>
                  <td>{row.role}</td>
                  <td>{snap?.resume_profiles_count ?? 0}</td>
                  <td>
                    {snap?.saved_jobs_count ?? 0} / {snap?.selected_jobs_count ?? 0}
                  </td>
                  <td>{snap?.manual_jobs_count ?? 0}</td>
                  <td>{snap?.letters_count ?? 0}</td>
                  <td>{snap?.updated_at ? new Date(snap.updated_at).toLocaleString() : "-"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </article>
    </div>
  );
}
