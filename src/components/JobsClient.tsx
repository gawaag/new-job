"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LiveSearchProgress } from "@/components/LiveSearchProgress";
import { SearchPanel } from "@/components/SearchPanel";
import { TitleWordsFilter } from "@/components/TitleWordsFilter";
import { useSitePrefs } from "@/components/SitePrefs";
import { canLaunchScrape, currentUserId } from "@/lib/client-auth";
import { addManualJob, loadJobState, loadManualJobs, loadResume, loadSearch, saveJobState, saveSearch, type JobState } from "@/lib/client-store";
import { useLiveSearch } from "@/lib/use-live-search";
import {
  compareJobsByDate,
  emptySearch,
  jobMatchesDate,
  jobMatchesSearch,
  normalizeOfferSort,
  parsePostedAt,
  type DateFilter,
  type OfferSort,
} from "@/lib/job-search";
import { structureOffer } from "@/lib/job-structure";
import { scoreJob } from "@/lib/match";
import { isRestrictedJob, normalizeRestrictedText } from "@/lib/restricted-jobs-filter";
import { jobIsSimplifiedApply, loadSimplifiedOnly, saveSimplifiedOnly } from "@/lib/simplified-apply";
import { resumeToCvData } from "@/lib/resume";
import {
  loadTitleFilterEnabled,
  loadTitleWordsText,
  parseTitleWords,
  titleFilterEnabledKey,
  titleHasExcludedWord,
  titleWordsStorageKey,
} from "@/lib/title-words-filter";
import type { Job, JobStatus, SearchCriteria } from "@/lib/types";

const DATE_KEY = "offrescv.dateFilter";
const SORT_KEY = "offrescv.offerSort";
const LAUNCH_KEY = "offrescv.searchLaunched";

function loadDateFilter(): DateFilter {
  if (typeof window === "undefined") return "all";
  const value = window.localStorage.getItem(DATE_KEY);
  if (value === "today" || value === "yesterday" || value === "week" || value === "month") return value;
  return "all";
}

function loadOfferSort(): OfferSort {
  if (typeof window === "undefined") return "newest";
  return normalizeOfferSort(window.localStorage.getItem(SORT_KEY));
}

type FeedJob = Job & { id: number };
type RestrictedReason = { restricted: boolean; reason?: string };
type RowItem = FeedJob & {
  selected: number;
  status: JobStatus;
  appliedAt?: string;
  match_score: number;
  restrictedInfo: RestrictedReason;
  customExcluded: boolean;
  customExcludedLabel?: string;
};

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

function companiesStorageKey(userId: string) {
  if (!userId) return "";
  return `offrescv.${userId}.excludeCompanies`;
}

function restrictedStorageKey(userId: string) {
  if (!userId) return "";
  return `offrescv.${userId}.excludeRestricted`;
}

function parseExcludedCompanies(raw: string) {
  return Array.from(new Set(raw.split(/[\n,;]+/).map((item) => item.trim()).filter(Boolean)));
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
  const [offerSort, setOfferSort] = useState<OfferSort>("newest");
  const [simplifiedOnly, setSimplifiedOnly] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [userId, setUserId] = useState("");
  const [excludeRestricted, setExcludeRestricted] = useState(true);
  const [excludedCompaniesText, setExcludedCompaniesText] = useState("");
  const [excludeTitleWords, setExcludeTitleWords] = useState(true);
  const [titleWordsText, setTitleWordsText] = useState("responsable, chef, directeur, manager");
  const [ownerCanScrape, setOwnerCanScrape] = useState(false);
  const [prefsReady, setPrefsReady] = useState(false);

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
    const syncAccount = () => {
      const accountId = currentUserId();
      setUserId(accountId);
      setOwnerCanScrape(canLaunchScrape());
      setExcludeTitleWords(loadTitleFilterEnabled(accountId));
      setTitleWordsText(loadTitleWordsText(accountId));
      if (accountId) {
        setExcludeRestricted(window.localStorage.getItem(restrictedStorageKey(accountId)) !== "0");
        setExcludedCompaniesText(window.localStorage.getItem(companiesStorageKey(accountId)) || "");
      }
      setPrefsReady(true);
    };
    syncAccount();
    setState(loadJobState());
    setCv(resumeToCvData(loadResume()));
    setCriteria(loadSearch());
    setDateFilter(loadDateFilter());
    setOfferSort(loadOfferSort());
    setSimplifiedOnly(loadSimplifiedOnly());
    setLaunched(window.localStorage.getItem(LAUNCH_KEY) === "1");
    reloadJobs();
    window.addEventListener("offrescv-auth", syncAccount);
    return () => window.removeEventListener("offrescv-auth", syncAccount);
  }, []);

  useEffect(() => {
    if (!userId) return;
    window.localStorage.setItem(restrictedStorageKey(userId), excludeRestricted ? "1" : "0");
  }, [userId, excludeRestricted]);

  useEffect(() => {
    if (!userId) return;
    window.localStorage.setItem(companiesStorageKey(userId), excludedCompaniesText);
  }, [userId, excludedCompaniesText]);

  useEffect(() => {
    if (!prefsReady) return;
    window.localStorage.setItem(titleFilterEnabledKey(userId), excludeTitleWords ? "1" : "0");
    window.localStorage.setItem(titleWordsStorageKey(userId), titleWordsText);
  }, [prefsReady, userId, excludeTitleWords, titleWordsText]);

  const excludedCompanies = useMemo(() => parseExcludedCompanies(excludedCompaniesText), [excludedCompaniesText]);
  const excludedCompaniesNormalized = useMemo(
    () => excludedCompanies.map((item) => normalizeRestrictedText(item)).filter(Boolean),
    [excludedCompanies],
  );
  const titleWords = useMemo(() => parseTitleWords(titleWordsText), [titleWordsText]);

  const rows = useMemo(() => {
    return jobs
      .map((job) => {
        const current = state[String(job.id)] || { selected: true, status: "open" as JobStatus };
        const restrictedInfo = isRestrictedJob(job);
        const normalizedCompany = normalizeRestrictedText(job.company || "");
        const customExcludedLabel =
          excludedCompanies.find((label, index) => {
            const normalized = excludedCompaniesNormalized[index];
            return normalized ? normalizedCompany.includes(normalized) : false;
          }) || undefined;
        return {
          ...job,
          selected: current.selected ? 1 : 0,
          status: current.status,
          appliedAt: current.appliedAt,
          match_score: cv ? scoreJob(cv, job, cv.professional_title, cv.location) : 0,
          restrictedInfo,
          customExcluded: Boolean(customExcludedLabel),
          customExcludedLabel,
        };
      })
      .filter((job) => job.status !== "hidden")
      .filter((job) => (launched ? jobMatchesSearch(job, criteria) : true))
      .filter((job) => jobMatchesDate(job, dateFilter))
      .filter((job) => (simplifiedOnly ? jobIsSimplifiedApply(job) : true));
  }, [jobs, state, cv, launched, criteria, dateFilter, simplifiedOnly, excludedCompanies, excludedCompaniesNormalized]);

  const titleHiddenCount = useMemo(() => {
    if (!excludeTitleWords) return 0;
    return rows.filter((job) => titleHasExcludedWord(job.title, titleWords)).length;
  }, [rows, excludeTitleWords, titleWords]);

  const afterTitleRows = useMemo(() => {
    if (!excludeTitleWords) return rows;
    return rows.filter((job) => !titleHasExcludedWord(job.title, titleWords));
  }, [rows, excludeTitleWords, titleWords]);

  const restrictedHiddenCount = useMemo(() => {
    if (!excludeRestricted) return 0;
    return afterTitleRows.filter((job) => job.restrictedInfo.restricted || job.customExcluded).length;
  }, [afterTitleRows, excludeRestricted]);

  const filteredRows = useMemo(() => {
    if (!excludeRestricted) return afterTitleRows;
    return afterTitleRows.filter((job) => !job.restrictedInfo.restricted && !job.customExcluded);
  }, [afterTitleRows, excludeRestricted]);

  const visibleRows = useMemo(() => {
    const column = COLUMNS.find((item) => item.id === statusFilter);
    const base =
      statusFilter === "all" || !column
        ? filteredRows
        : filteredRows.filter((job) => column.statuses.includes(job.status));
    const now = new Date();
    return [...base].sort((a, b) => compareJobsByDate(a, b, offerSort, now));
  }, [filteredRows, statusFilter, offerSort]);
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
        offerSort={offerSort}
        simplifiedOnly={simplifiedOnly}
        launched={launched}
        resultCount={filteredRows.length}
        totalCount={visibleTotal}
        missingDateCount={missingDateCount}
        onCriteriaChange={setCriteria}
        onDateFilterChange={(next) => {
          setDateFilter(next);
          persistSearch({ ...criteria, posted: next }, launched, next);
        }}
        onOfferSortChange={(next) => {
          setOfferSort(next);
          window.localStorage.setItem(SORT_KEY, next);
        }}
        onSimplifiedOnlyChange={(next) => {
          setSimplifiedOnly(next);
          saveSimplifiedOnly(next);
        }}
        canLaunchLive={ownerCanScrape}
        onLaunch={(next) => {
          const withDate = { ...next, posted: dateFilter };
          setCriteria(withDate);
          setLaunched(true);
          persistSearch(withDate, true, dateFilter);
          if (ownerCanScrape) void live.launchLive(withDate);
        }}
        onReset={() => {
          const cleared = emptySearch();
          setCriteria(cleared);
          setLaunched(false);
          setDateFilter("all");
          setSimplifiedOnly(false);
          saveSimplifiedOnly(false);
          persistSearch(cleared, false, "all");
        }}
      />
      {ownerCanScrape ? (
        <LiveSearchProgress
          localApp={live.localApp}
          workerReady={live.workerReady}
          status={live.status}
          notice={live.notice}
        />
      ) : null}
      <TitleWordsFilter
        enabled={excludeTitleWords}
        wordsText={titleWordsText}
        hiddenCount={titleHiddenCount}
        onEnabledChange={setExcludeTitleWords}
        onWordsTextChange={setTitleWordsText}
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
              {t("jobsFilterAll")} · {filteredRows.length}
            </button>
            {COLUMNS.map((column) => {
              const count = filteredRows.filter((job) => column.statuses.includes(job.status)).length;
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
          <div className="jobs-safety">
            <label className="inline jobs-safety-toggle">
              <input
                type="checkbox"
                checked={excludeRestricted}
                onChange={(event) => setExcludeRestricted(event.target.checked)}
              />
              {t("jobsExcludeRestricted")}
            </label>
            {excludeRestricted && restrictedHiddenCount > 0 ? (
              <div className="jobs-safety-note">
                <span className="muted">
                  {restrictedHiddenCount} {restrictedHiddenCount > 1 ? t("jobsHiddenMany") : t("jobsHiddenOne")}
                </span>
                <button className="link-btn" type="button" onClick={() => setExcludeRestricted(false)}>
                  {t("jobsRevealHidden")}
                </button>
              </div>
            ) : null}
          </div>
        </div>
        <label className="stack jobs-custom-company">
          <span>{t("jobsExcludeCompanies")}</span>
          <input
            value={excludedCompaniesText}
            onChange={(event) => setExcludedCompaniesText(event.target.value)}
            placeholder={t("jobsExcludeCompaniesPh")}
          />
          <span className="muted">{t("jobsExcludeCompaniesHelp")}</span>
        </label>
        {visibleRows.length === 0 ? (
          <p className="muted">{t("jobsNoMatch")}</p>
        ) : (
          <div className="jobs-grid">
            {visibleRows.map((job: RowItem) => {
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
                  {!excludeRestricted && (job.restrictedInfo.restricted || job.customExcluded) ? (
                    <span className="pill restricted-pill" title={job.customExcluded ? `Entreprise exclue : ${job.customExcludedLabel}` : job.restrictedInfo.reason}>
                      {job.customExcluded ? t("jobsExcludedCompanyBadge") : t("jobsRestrictedBadge")}
                    </span>
                  ) : null}
                  {!excludeRestricted && (job.restrictedInfo.reason || job.customExcludedLabel) ? (
                    <p className="muted job-card-meta">
                      {job.customExcluded ? `Entreprise exclue : ${job.customExcludedLabel}` : job.restrictedInfo.reason}
                    </p>
                  ) : null}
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
