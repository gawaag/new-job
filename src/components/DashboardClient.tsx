"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { canLaunchScrape, currentAccount } from "@/lib/client-auth";
import { DossierTools } from "@/components/cv/DossierTools";
import { useSitePrefs } from "@/components/SitePrefs";
import { loadJobState, loadManualJobs, loadResume } from "@/lib/client-store";
import { isOriginalCvMode } from "@/lib/original-cv";
import { blockFilled } from "@/lib/resume";
import type { Job } from "@/lib/types";

export function DashboardClient() {
  const { t } = useSitePrefs();
  const [name, setName] = useState("");
  const [filled, setFilled] = useState(0);
  const [openJobs, setOpenJobs] = useState(0);
  const [kept, setKept] = useState(0);
  const [ownerCanScrape, setOwnerCanScrape] = useState(false);

  useEffect(() => {
    const syncAccount = () => {
      const account = currentAccount();
      const resume = loadResume();
      setName(account?.name || resume.identite.prenom || "");
      setOwnerCanScrape(canLaunchScrape());
    };
    syncAccount();
    window.addEventListener("offrescv-auth", syncAccount);
    const account = currentAccount();
    const resume = loadResume();
    const state = loadJobState();
    setName(account?.name || resume.identite.prenom || "");
    const blocks = ["identite", "contact", "experiences", "formations", "competences", "langues"] as const;
    const filledBlocks = blocks.filter((id) => blockFilled(resume, id)).length;
    setFilled(isOriginalCvMode() ? Math.max(filledBlocks, 1) : filledBlocks);
    fetch("/jobs.json")
      .then((res) => res.json())
      .then((payload: { jobs?: Array<Job & { id: number }> }) => {
        const jobs = [...(payload.jobs || []), ...loadManualJobs()];
        const open = jobs.filter((job) => (state[String(job.id)]?.status || "open") === "open");
        setOpenJobs(open.length);
        setKept(open.filter((job) => state[String(job.id)]?.selected !== false).length);
      })
      .catch(() => {
        setOpenJobs(0);
        setKept(0);
      });
    return () => window.removeEventListener("offrescv-auth", syncAccount);
  }, []);

  return (
    <div className="stack">
      <div className="stats-row">
        <article className="stat-card">
          <strong>{filled}/6</strong>
          <span>{t("dashCvBlocks")}</span>
        </article>
        <article className="stat-card">
          <strong>{openJobs}</strong>
          <span>{t("dashOpenJobs")}</span>
        </article>
        <article className="stat-card">
          <strong>{kept}</strong>
          <span>{t("dashKeptJobs")}</span>
        </article>
      </div>
      <DossierTools onImported={() => undefined} />
      <div className="grid-3">
        <article className="card">
          <h2>{t("navCv")}</h2>
          <p>{name ? `${name}, ${t("dashCvReady")}` : t("dashCvEmpty")}</p>
          <Link className="btn" href="/mon-cv">
            {t("dashOpenCv")}
          </Link>
        </article>
        <article className="card">
          <h2>{t("navJobs")}</h2>
          <p>{t("dashJobsBody")}</p>
          <Link className="btn" href="/tableau">
            {t("homeSeeJobs")}
          </Link>
        </article>
        <article className="card">
          <h2>{t("navSearch")}</h2>
          <p>{t("dashSearchBody")}</p>
          <Link className="btn secondary" href="/bots">
            {ownerCanScrape ? t("dashLaunchSearch") : t("dashFilterSearch")}
          </Link>
        </article>
      </div>
    </div>
  );
}
