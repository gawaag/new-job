"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LiveSearchProgress } from "@/components/LiveSearchProgress";
import { SearchPanel } from "@/components/SearchPanel";
import { TitleWordsFilter } from "@/components/TitleWordsFilter";
import { useSitePrefs } from "@/components/SitePrefs";
import { canLaunchScrape, currentUserId } from "@/lib/client-auth";
import { loadManualJobs, loadSearch, saveSearch } from "@/lib/client-store";
import {
  loadTitleFilterEnabled,
  loadTitleWordsText,
  parseTitleWords,
  titleFilterEnabledKey,
  titleHasExcludedWord,
  titleWordsStorageKey,
} from "@/lib/title-words-filter";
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
import { jobIsSimplifiedApply, loadSimplifiedOnly, saveSimplifiedOnly } from "@/lib/simplified-apply";
import type { Job, SearchCriteria } from "@/lib/types";

type FeedJob = Job & { id: number };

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

export function BotsSearchClient() {
  const { t } = useSitePrefs();
  const [jobs, setJobs] = useState<FeedJob[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [criteria, setCriteria] = useState<SearchCriteria>(emptySearch());
  const [launched, setLaunched] = useState(false);
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [offerSort, setOfferSort] = useState<OfferSort>("newest");
  const [simplifiedOnly, setSimplifiedOnly] = useState(false);
  const [ownerMessage, setOwnerMessage] = useState("");
  const [userId, setUserId] = useState("");
  const [ownerCanScrape, setOwnerCanScrape] = useState(false);
  const [excludeTitleWords, setExcludeTitleWords] = useState(true);
  const [titleWordsText, setTitleWordsText] = useState("responsable, chef, directeur, manager");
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
      setPrefsReady(true);
    };
    syncAccount();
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
    if (!prefsReady) return;
    window.localStorage.setItem(titleFilterEnabledKey(userId), excludeTitleWords ? "1" : "0");
    window.localStorage.setItem(titleWordsStorageKey(userId), titleWordsText);
  }, [prefsReady, userId, excludeTitleWords, titleWordsText]);

  const titleWords = useMemo(() => parseTitleWords(titleWordsText), [titleWordsText]);

  const searchedJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (launched && !jobMatchesSearch(job, criteria)) return false;
      if (!jobMatchesDate(job, dateFilter)) return false;
      return simplifiedOnly ? jobIsSimplifiedApply(job) : true;
    });
  }, [jobs, launched, criteria, dateFilter, simplifiedOnly]);

  const titleHiddenCount = useMemo(() => {
    if (!excludeTitleWords) return 0;
    return searchedJobs.filter((job) => titleHasExcludedWord(job.title, titleWords)).length;
  }, [searchedJobs, excludeTitleWords, titleWords]);

  const visibleJobs = useMemo(() => {
    const base = excludeTitleWords
      ? searchedJobs.filter((job) => !titleHasExcludedWord(job.title, titleWords))
      : searchedJobs;
    const now = new Date();
    return [...base].sort((a, b) => compareJobsByDate(a, b, offerSort, now));
  }, [searchedJobs, excludeTitleWords, titleWords, offerSort]);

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
    if (ownerCanScrape) void live.launchLive(withDate);
  }

  function reset() {
    const cleared = emptySearch();
    setCriteria(cleared);
    setLaunched(false);
    setDateFilter("all");
    setSimplifiedOnly(false);
    saveSimplifiedOnly(false);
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
        offerSort={offerSort}
        simplifiedOnly={simplifiedOnly}
        launched={launched}
        resultCount={visibleJobs.length}
        totalCount={jobs.length}
        missingDateCount={missingDateCount}
        onCriteriaChange={setCriteria}
        onDateFilterChange={changeDate}
        onOfferSortChange={(next) => {
          setOfferSort(next);
          window.localStorage.setItem(SORT_KEY, next);
        }}
        onSimplifiedOnlyChange={(next) => {
          setSimplifiedOnly(next);
          saveSimplifiedOnly(next);
        }}
        onLaunch={launch}
        onReset={reset}
        canLaunchLive={ownerCanScrape}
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
      {ownerCanScrape ? (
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
      ) : null}
    </div>
  );
}
