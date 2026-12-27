"use client";

import Link from "next/link";
import { LandingStats } from "@/components/LandingStats";
import { useSitePrefs } from "@/components/SitePrefs";

export default function HomePage() {
  const { t } = useSitePrefs();
  const title = t("homeTitle");
  const em = t("homeTitleEm");
  const [before, after] = title.split(em);
  return (
    <section className="hero landing">
      <div className="hero-copy">
        <p className="eyebrow">New Job</p>
        <h1>
          {before}
          <em>{em}</em>
          {after}
        </h1>
        <p className="lead">{t("homeLead")}</p>
        <div className="toolbar">
          <Link className="btn" href="/mon-cv">
            {t("homeFillCv")}
          </Link>
          <Link className="btn secondary" href="/tableau">
            {t("homeSeeJobs")}
          </Link>
        </div>
        <LandingStats />
      </div>
      <aside className="hero-panel" aria-hidden="true">
        <article className="preview-job">
          <span className="company-mark">CA</span>
          <div>
            <strong>{t("homeJob1")}</strong>
            <p>{t("homeJob1Meta")}</p>
          </div>
          <span className="match-pill">92%</span>
        </article>
        <article className="preview-job">
          <span className="company-mark">EQ</span>
          <div>
            <strong>{t("homeJob2")}</strong>
            <p>{t("homeJob2Meta")}</p>
          </div>
          <span className="match-pill">86%</span>
        </article>
        <article className="preview-cv">
          <p className="eyebrow">{t("homePreviewCv")}</p>
          <strong>Amine Chebaibi</strong>
          <p>{t("homeJob1")}</p>
          <p>{t("homePreviewCvBody")}</p>
        </article>
      </aside>
      <div className="grid-3">
        <article className="card">
          <h2>{t("homeCard1Title")}</h2>
          <p>{t("homeCard1Body")}</p>
        </article>
        <article className="card">
          <h2>{t("homeCard2Title")}</h2>
          <p>{t("homeCard2Body")}</p>
        </article>
        <article className="card">
          <h2>{t("homeCard3Title")}</h2>
          <p>{t("homeCard3Body")}</p>
        </article>
      </div>
    </section>
  );
}
