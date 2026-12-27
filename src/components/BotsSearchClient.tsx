"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LiveSearchProgress } from "@/components/LiveSearchProgress";
import { SearchPanel } from "@/components/SearchPanel";
import { useSitePrefs } from "@/components/SitePrefs";
import { loadManualJobs, loadSearch, saveSearch } from "@/lib/client-store";
import { useLiveSearch } from "@/lib/use-live-search";
import {
  emptySearch,
  jobMatchesDate,
  jobMatchesSearch,
  parsePostedAt,
  type DateFilter,
} from "@/lib/job-search";
import { structureOffer } from "@/lib/job-structure";
import type { Job, SearchCriteria } from "@/lib/types";

type FeedJob = Job & { id: number };

const DATE_KEY = "offrescv.dateFilter";
const LAUNCH_KEY = "offrescv.searchLaunched";

function loadDateFilter(): DateFilter {
  if (typeof window === "undefined") return "all";
  const value = window.localStorage.getItem(DATE_KEY);
  if (value === "today" || value === "yesterday" || value === "week" || value === "month") return value;
  return "all";
}

export function BotsSearchClient() {
  const { t } = useSitePrefs();
  const [jobs, setJobs] = useState<FeedJob[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [criteria, setCriteria] = useState<SearchCriteria>(emptySearch());
  const [launched, setLaunched] = useState(false);
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [ownerMessage, setOwnerMessage] = useState("");

  function reloadJobs() {
    fetch(`/jobs.json?t=${Date.now()}`)
      .then((res) => res.json())
      .then((payload: { jobs?: FeedJob[] }) => setJobs([...(payload.jobs || []), ...loadManualJobs()]))
      .catch(() => {
        setJobs(loadManualJobs());
        setError(t("jobsFeedError"));
      })
      .finally(() => setReady(true));
  }

  const live = useLiveSearch(reloadJobs);

  useEffect(() => {
    setCriteria(loadSearch());
    setDateFilter(loadDateFilter());
    setLaunched(window.localStorage.getItem(LAUNCH_KEY) === "1");
    reloadJobs();
  }, []);

  const visibleJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (launched && !jobMatchesSearch(job, criteria)) return false;
      return jobMatchesDate(job, dateFilter);
    });
  }, [jobs, launched, criteria, dateFilter]);

  const missingDateCount = useMemo(() => jobs.filter((job) => !parsePostedAt(job.posted_at)).length, [jobs]);

  function persist(next: SearchCriteria, nextLaunched: boolean, nextDate: DateFilter) {
    saveSearch(next);
    window.localStorage.setItem(LAUNCH_KEY, nextLaunched ? "1" : "0");
    window.localStorage.setItem(DATE_KEY, nextDate);
  }

  function launch(next: SearchCriteria) {
    const withDate = { ...next, posted: dateFilter };
    setCriteria(withDate);
    setLaunched(true);
    persist(withDate, true, dateFilter);
    void live.launchLive(withDate);
  }

  function reset() {
    const cleared = emptySearch();
    setCriteria(cleared);
    setLaunched(false);
    setDateFilter("all");
    persist(cleared, false, "all");
  }

  function changeDate(next: DateFilter) {
    setDateFilter(next);
    persist({ ...criteria, posted: next }, launched, next);
  }

  return (
    <div className="stack">
      <SearchPanel
        criteria={criteria}
        dateFilter={dateFilter}
        launched={launched}
        resultCount={visibleJobs.length}
        totalCount={jobs.length}
        missingDateCount={missingDateCount}
        onCriteriaChange={setCriteria}
        onDateFilterChange={changeDate}
        onLaunch={launch}
        onReset={reset}
      />
      <LiveSearchProgress
        localApp={live.localApp}
        workerReady={live.workerReady}
        status={live.status}
        notice={live.notice}
      />
      {error ? <p className="error">{error}</p> : null}
      {!ready ? (
        <p className="muted">{t("jobsLoading")}</p>
      ) : visibleJobs.length === 0 ? (
        <article className="card">
          <p className="muted">{dateFilter !== "all" ? t("jobsNoDate") : t("jobsNoMatch")}</p>
        </article>
      ) : (
        <div className="stack">
          {visibleJobs.map((job) => {
            const offer = structureOffer(job);
            return (
              <article className="card job" key={job.id}>
                <span className="company-mark">{(job.company || "?").slice(0, 2).toUpperCase()}</span>
                <div>
                  <h3>
                    <Link href={`/offre?id=${job.id}`}>{job.title}</Link>
                  </h3>
                  <p className="muted">
                    {[offer.company, offer.location, offer.contract].filter(Boolean).join(" · ")}
                  </p>
                  <p className="muted">{t("jobsPosted")} : {offer.postedAt}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <article className="card stack">
        <h2>{t("ownerTitle")}</h2>
        <p className="muted">{t("ownerLead")}</p>
        <button
          className="btn secondary"
          type="button"
          onClick={() => {
            const saved = { ...criteria, posted: dateFilter };
            saveSearch(saved);
            const blob = new Blob([JSON.stringify(saved, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "scrape-criteria.json";
            link.click();
            URL.revokeObjectURL(url);
            setOwnerMessage(t("ownerSaved"));
          }}
        >
          {t("ownerSave")}
        </button>
        {ownerMessage ? <p className="muted">{ownerMessage}</p> : null}
      </article>
    </div>
  );
}
