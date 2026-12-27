"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LiveSearchProgress } from "@/components/LiveSearchProgress";
import { SearchPanel } from "@/components/SearchPanel";
import { useSitePrefs } from "@/components/SitePrefs";
import { addManualJob, loadJobState, loadManualJobs, loadResume, loadSearch, saveJobState, saveSearch, type JobState } from "@/lib/client-store";
import { useLiveSearch } from "@/lib/use-live-search";
import { emptySearch, jobMatchesDate, jobMatchesSearch, parsePostedAt, type DateFilter } from "@/lib/job-search";
import { structureOffer } from "@/lib/job-structure";
import { scoreJob } from "@/lib/match";
import { resumeToCvData } from "@/lib/resume";
import type { Job, JobStatus, SearchCriteria } from "@/lib/types";

const DATE_KEY = "offrescv.dateFilter";
const LAUNCH_KEY = "offrescv.searchLaunched";

function loadDateFilter(): DateFilter {
  if (typeof window === "undefined") return "all";
  const value = window.localStorage.getItem(DATE_KEY);
  if (value === "today" || value === "yesterday" || value === "week" || value === "month") return value;
  return "all";
}

type FeedJob = Job & { id: number };

const COLUMNS: Array<{ id: string; labelKey: "jobsColTodo" | "jobsColApplied" | "jobsColFollowup" | "jobsColInterview" | "jobsColDone"; statuses: JobStatus[] }> = [
  { id: "todo", labelKey: "jobsColTodo", statuses: ["open"] },
  { id: "applied", labelKey: "jobsColApplied", statuses: ["applied"] },
  { id: "followup", labelKey: "jobsColFollowup", statuses: ["followup"] },
  { id: "interview", labelKey: "jobsColInterview", statuses: ["interview"] },
  { id: "done", labelKey: "jobsColDone", statuses: ["closed", "offer", "cancelled"] },
];

const MOVES: Array<{ status: JobStatus; labelKey: "jobsColTodo" | "jobsColApplied" | "jobsColFollowup" | "jobsColInterview" | "jobsOffer" | "jobsClosed" }> = [
  { status: "open", labelKey: "jobsColTodo" },
  { status: "applied", labelKey: "jobsColApplied" },
  { status: "followup", labelKey: "jobsColFollowup" },
  { status: "interview", labelKey: "jobsColInterview" },
  { status: "offer", labelKey: "jobsOffer" },
  { status: "closed", labelKey: "jobsClosed" },
];

function daysSince(iso?: string) {
  if (!iso) return 0;
  const start = new Date(iso).getTime();
  if (Number.isNaN(start)) return 0;
  return Math.floor((Date.now() - start) / 86400000);
}

function followupDue(status: JobStatus, appliedAt?: string) {
  return (status === "applied" || status === "followup") && daysSince(appliedAt) >= 7;
}

export function JobsClient() {
  const { t } = useSitePrefs();
  const [jobs, setJobs] = useState<FeedJob[]>([]);
  const [state, setState] = useState<JobState>({});
  const [error, setError] = useState("");
  const [cv, setCv] = useState<ReturnType<typeof resumeToCvData> | null>(null);
  const [ready, setReady] = useState(false);
  const [manualTitle, setManualTitle] = useState("");
  const [manualCompany, setManualCompany] = useState("");
  const [manualText, setManualText] = useState("");
  const [manualError, setManualError] = useState("");
  const [criteria, setCriteria] = useState<SearchCriteria>(emptySearch());
  const [launched, setLaunched] = useState(false);
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [statusFilter, setStatusFilter] = useState("all");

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
    setState(loadJobState());
    setCv(resumeToCvData(loadResume()));
    setCriteria(loadSearch());
    setDateFilter(loadDateFilter());
    setLaunched(window.localStorage.getItem(LAUNCH_KEY) === "1");
    reloadJobs();
  }, []);

  const rows = useMemo(() => {
    return jobs
      .map((job) => {
        const current = state[String(job.id)] || { selected: true, status: "open" as JobStatus };
        return {
          ...job,
          selected: current.selected ? 1 : 0,
          status: current.status,
          appliedAt: current.appliedAt,
          match_score: cv ? scoreJob(cv, job, cv.professional_title, cv.location) : 0,
        };
      })
      .filter((job) => job.status !== "hidden")
      .filter((job) => (launched ? jobMatchesSearch(job, criteria) : true))
      .filter((job) => jobMatchesDate(job, dateFilter))
      .sort((a, b) => b.match_score - a.match_score);
  }, [jobs, state, cv, launched, criteria, dateFilter]);

  const visibleRows = useMemo(() => {
    if (statusFilter === "all") return rows;
    const column = COLUMNS.find((item) => item.id === statusFilter);
    if (!column) return rows;
    return rows.filter((job) => column.statuses.includes(job.status));
  }, [rows, statusFilter]);
  const missingDateCount = useMemo(() => jobs.filter((job) => !parsePostedAt(job.posted_at)).length, [jobs]);
  const visibleTotal = useMemo(
    () => jobs.filter((job) => (state[String(job.id)]?.status || "open") !== "hidden").length,
    [jobs, state],
  );

  function persistSearch(next: SearchCriteria, nextLaunched: boolean, nextDate: DateFilter) {
    saveSearch(next);
    window.localStorage.setItem(LAUNCH_KEY, nextLaunched ? "1" : "0");
    window.localStorage.setItem(DATE_KEY, nextDate);
  }

  function update(id: number, patch: Partial<{ selected: boolean; status: JobStatus; appliedAt?: string }>) {
    const previous = state[String(id)] || { selected: true, status: "open" as JobStatus };
    const status = patch.status ?? previous.status;
    const appliedAt =
      patch.appliedAt ??
      previous.appliedAt ??
      (status === "applied" || status === "followup" || status === "interview" ? new Date().toISOString().slice(0, 10) : undefined);
    const next = {
      ...state,
      [String(id)]: {
        selected: patch.selected ?? previous.selected,
        status,
        appliedAt,
      },
    };
    setState(next);
    saveJobState(next);
  }

  return (
    <div className="stack">
      <SearchPanel
        criteria={criteria}
        dateFilter={dateFilter}
        launched={launched}
        resultCount={rows.length}
        totalCount={visibleTotal}
        missingDateCount={missingDateCount}
        onCriteriaChange={setCriteria}
        onDateFilterChange={(next) => {
          setDateFilter(next);
          persistSearch(criteria, launched, next);
        }}
        onLaunch={(next) => {
          setCriteria(next);
          setLaunched(true);
          persistSearch(next, true, dateFilter);
          void live.launchLive(next);
        }}
        onReset={() => {
          const cleared = emptySearch();
          setCriteria(cleared);
          setLaunched(false);
          setDateFilter("all");
          persistSearch(cleared, false, "all");
        }}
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
      ) : jobs.length === 0 ? (
        <p className="muted">{t("jobsEmpty")}</p>
      ) : rows.length === 0 ? (
        <p className="muted">
          {dateFilter !== "all" ? t("jobsNoDate") : t("jobsNoMatch")}
        </p>
      ) : (
        <>
        <div className="jobs-toolbar">
          <div className="filter-row" role="group" aria-label={t("navJobs")}>
            <button
              className={`filter-chip ${statusFilter === "all" ? "active" : ""}`}
              type="button"
              onClick={() => setStatusFilter("all")}
            >
              {t("jobsFilterAll")} · {rows.length}
            </button>
            {COLUMNS.map((column) => {
              const count = rows.filter((job) => column.statuses.includes(job.status)).length;
              return (
                <button
                  key={column.id}
                  className={`filter-chip ${statusFilter === column.id ? "active" : ""}`}
                  type="button"
                  onClick={() => setStatusFilter(column.id)}
                >
                  {t(column.labelKey)} · {count}
                </button>
              );
            })}
          </div>
        </div>
        {visibleRows.length === 0 ? (
          <p className="muted">{t("jobsNoMatch")}</p>
        ) : (
          <div className="jobs-grid">
            {visibleRows.map((job) => {
              const offer = structureOffer(job);
              const due = followupDue(job.status, job.appliedAt);
              const column = COLUMNS.find((item) => item.statuses.includes(job.status));
              return (
                <article className={`card job-card ${due ? "followup-due" : ""}`} key={job.id}>
                  <h3>
                    <Link href={`/offre?id=${job.id}`}>{job.title}</Link>
                  </h3>
                  <p className="muted job-card-meta">
                    {[offer.company, offer.location].filter(Boolean).join(" · ")} · {job.match_score}%
                  </p>
                  <p className="muted job-card-meta">{t("jobsPosted")} : {offer.postedAt}</p>
                  {job.appliedAt ? <p className="muted job-card-meta">{t("jobsAppliedOn")} : {job.appliedAt.split("-").reverse().join("/")}</p> : null}
                  {column ? <span className="pill">{t(column.labelKey)}</span> : null}
                  {due ? <p className="followup-flag">{t("jobsFollowupDue")}</p> : null}
                  <label className="inline">
                    <input
                      type="checkbox"
                      checked={Boolean(job.selected)}
                      onChange={(event) => update(job.id, { selected: event.target.checked })}
                    />
                    {t("jobsKeep")}
                  </label>
                  <div className="toolbar">
                    {MOVES.filter((move) => move.status !== job.status).map((move) => (
                      <button key={move.status} className="btn secondary" type="button" onClick={() => update(job.id, { status: move.status })}>
                        {t(move.labelKey)}
                      </button>
                    ))}
                    <button className="btn secondary" type="button" onClick={() => update(job.id, { status: "hidden" })}>
                      {t("jobsRemove")}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        {jobs.some((job) => (state[String(job.id)]?.status || "open") === "hidden") ? (
          <article className="card stack">
            <h2>{t("jobsHidden")}</h2>
            {jobs
              .filter((job) => (state[String(job.id)]?.status || "open") === "hidden")
              .map((job) => (
                <div key={job.id} className="toolbar">
                  <span>{job.title}</span>
                  <button className="btn secondary" type="button" onClick={() => update(job.id, { status: "open" })}>
                    {t("jobsRestore")}
                  </button>
                </div>
              ))}
          </article>
        ) : null}
        </>
      )}
      <article className="card stack">
        <h2>{t("jobsPasteTitle")}</h2>
        <p className="muted">{t("jobsPasteLead")}</p>
        <label>
          {t("jobsTitleField")}
          <input value={manualTitle} onChange={(event) => setManualTitle(event.target.value)} />
        </label>
        <label>
          {t("jobsCompanyField")}
          <input value={manualCompany} onChange={(event) => setManualCompany(event.target.value)} />
        </label>
        <label>
          {t("jobsTextField")}
          <textarea rows={6} value={manualText} onChange={(event) => setManualText(event.target.value)} />
        </label>
        {manualError ? <p className="error">{manualError}</p> : null}
        <button
          className="btn"
          type="button"
          onClick={() => {
            try {
              const job = addManualJob({ title: manualTitle, company: manualCompany, description: manualText });
              setJobs((items) => [job, ...items.filter((item) => item.id !== job.id)]);
              setManualTitle("");
              setManualCompany("");
              setManualText("");
              setManualError("");
            } catch (err) {
              setManualError((err as Error).message);
            }
          }}
        >
          {t("jobsAdd")}
        </button>
      </article>
    </div>
  );
}
