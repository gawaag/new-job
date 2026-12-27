"use client";

import { useEffect, useState } from "react";
import { useSitePrefs } from "@/components/SitePrefs";
import { TEMPLATE_CATALOG } from "@/lib/cv-catalog";

function Counter({ value, label }: { value: number; label: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 700);
      setShown(Math.round(value * progress));
      if (progress < 1) requestAnimationFrame(tick);
    };
    const id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [value]);
  return (
    <article className="stat-card">
      <strong>{shown}</strong>
      <span>{label}</span>
    </article>
  );
}

export function LandingStats() {
  const { t } = useSitePrefs();
  const [jobs, setJobs] = useState(0);
  useEffect(() => {
    fetch("/jobs.json")
      .then((res) => res.json())
      .then((payload: { jobs?: unknown[] }) => setJobs(payload.jobs?.length || 0))
      .catch(() => setJobs(0));
  }, []);
  const ats = TEMPLATE_CATALOG.filter((item) => item.group === "ats").length;
  return (
    <div className="stats-row">
      <Counter value={jobs} label={t("statsJobs")} />
      <Counter value={TEMPLATE_CATALOG.length} label={t("statsTemplates")} />
      <Counter value={ats} label={t("statsAts")} />
    </div>
  );
}
