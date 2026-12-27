import fs from "node:fs";
import path from "node:path";
import { LIVE_PAGES_PER_SOURCE } from "./config";
import { hasJob, hasJobUrl, listJobs, upsertJob } from "./db";
import { jobMatchesDate, normalizeDateFilter, type DateFilter } from "./job-search";
import {
  scrapeFranceTravail,
  scrapeHelloWork,
  scrapeLinkedIn,
  scrapeMeteojob,
  type ScrapedJob,
} from "./scrape";
import type { SearchCriteria } from "./types";

export type LiveSourceStatus = {
  id: string;
  label: string;
  state: "pending" | "reading" | "done" | "paste-only" | "blocked" | "error";
  newOffers: number;
  detail: string;
};

export type LiveSearchStatus = {
  running: boolean;
  startedAt: string | null;
  finishedAt: string | null;
  site: string;
  message: string;
  delaySeconds: number;
  newOffers: number;
  totalOffers: number;
  sources: LiveSourceStatus[];
};

const PASTE_ONLY: Array<{ id: string; label: string; detail: string }> = [
  {
    id: "apec",
    label: "APEC",
    detail: "Les pages publiques d'APEC demandent un contrôle JavaScript. Pas de lecture automatique. Collez l'offre à la main.",
  },
  {
    id: "indeed",
    label: "Indeed",
    detail: "Indeed affiche un contrôle de sécurité. Pas de contournement. Collez l'offre à la main.",
  },
  {
    id: "wttj",
    label: "Welcome to the Jungle",
    detail: "Welcome to the Jungle refuse la lecture automatique des pages publiques. Collez l'offre à la main.",
  },
  {
    id: "jobteaser",
    label: "JobTeaser",
    detail: "JobTeaser affiche un contrôle de sécurité. Pas de lecture automatique. Collez l'offre à la main.",
  },
];

const LIVE_SOURCES: Array<{
  id: string;
  label: string;
  limit: number;
  scrape: (
    what: string,
    where: string,
    limit: number,
    contract: string,
    onBatch?: (jobs: ScrapedJob[]) => void,
    onWait?: (seconds: number) => void,
    dateFilter?: DateFilter,
  ) => Promise<ScrapedJob[]>;
}> = [
  { id: "francetravail", label: "France Travail", limit: LIVE_PAGES_PER_SOURCE * 20, scrape: scrapeFranceTravail },
  { id: "meteojob", label: "Meteojob", limit: LIVE_PAGES_PER_SOURCE * 20, scrape: scrapeMeteojob },
  { id: "hellowork", label: "HelloWork", limit: LIVE_PAGES_PER_SOURCE * 30, scrape: scrapeHelloWork },
  { id: "linkedin", label: "LinkedIn", limit: LIVE_PAGES_PER_SOURCE * 25, scrape: scrapeLinkedIn },
];

function emptyStatus(): LiveSearchStatus {
  return {
    running: false,
    startedAt: null,
    finishedAt: null,
    site: "",
    message: "Aucune recherche en direct pour le moment.",
    delaySeconds: 0,
    newOffers: 0,
    totalOffers: listJobs().length,
    sources: [
      ...LIVE_SOURCES.map((source) => ({
        id: source.id,
        label: source.label,
        state: "pending" as const,
        newOffers: 0,
        detail: "",
      })),
      ...PASTE_ONLY.map((source) => ({
        id: source.id,
        label: source.label,
        state: "paste-only" as const,
        newOffers: 0,
        detail: source.detail,
      })),
    ],
  };
}

let status: LiveSearchStatus = emptyStatus();
let current: Promise<LiveSearchStatus> | null = null;

function publishJobs() {
  const jobs = listJobs().map((job) => ({ ...job }));
  const out = path.join(process.cwd(), "public", "jobs.json");
  fs.writeFileSync(out, JSON.stringify({ published_at: new Date().toISOString(), jobs }, null, 2));
  status.totalOffers = jobs.length;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getLiveSearchStatus() {
  status.totalOffers = listJobs().length;
  return status;
}

export function startLiveSearch(criteria: SearchCriteria) {
  if (current) return current;
  current = runLiveSearch(criteria).finally(() => {
    current = null;
  });
  return current;
}

async function runLiveSearch(criteria: SearchCriteria) {
  const what = criteria.what.trim() || "contrôleur de gestion";
  const where = criteria.city.trim() || (criteria.country && criteria.country !== "France" ? criteria.country : "");
  const posted = normalizeDateFilter(criteria.posted);
  status = {
    ...emptyStatus(),
    running: true,
    startedAt: new Date().toISOString(),
    message:
      posted === "all"
        ? `Recherche en direct pour « ${what} ».`
        : `Recherche en direct pour « ${what} », période choisie avant le lancement.`,
    totalOffers: listJobs().length,
  };

  const seen = new Set<string>();
  const collect = (sourceId: string, jobs: ScrapedJob[]) => {
    const source = status.sources.find((item) => item.id === sourceId);
    for (const job of jobs) {
      if (!jobMatchesDate(job, posted)) continue;
      const key = `${job.source}|${job.source_id}|${job.url}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const already = hasJob(job.source, job.source_id) || hasJobUrl(job.url);
      upsertJob(job);
      if (!already) {
        status.newOffers += 1;
        if (source) source.newOffers += 1;
      }
    }
    publishJobs();
    status.message = `${status.site} : ${status.newOffers} nouvelle${status.newOffers > 1 ? "s" : ""} offre${status.newOffers > 1 ? "s" : ""} ajoutée${status.newOffers > 1 ? "s" : ""}.`;
  };

  for (let index = 0; index < LIVE_SOURCES.length; index += 1) {
    const source = LIVE_SOURCES[index];
    const row = status.sources.find((item) => item.id === source.id);
    if (index > 0) {
      const seconds = 10 + Math.floor(Math.random() * 6);
      status.delaySeconds = seconds;
      status.site = source.label;
      status.message = `Pause de ${seconds} secondes avant de lire ${source.label}.`;
      await sleep(seconds * 1000);
    }
    status.delaySeconds = 0;
    status.site = source.label;
    status.message = `Lecture de ${source.label}…`;
    if (row) {
      row.state = "reading";
      row.detail = `Lecture des pages publiques de ${source.label}.`;
    }
    try {
      const jobs = await source.scrape(
        what,
        where,
        source.limit,
        criteria.contract || "",
        (batch) => collect(source.id, batch),
        (seconds) => {
          status.delaySeconds = seconds;
          status.message = `Pause de ${seconds} secondes avant la page suivante de ${source.label}.`;
        },
        posted,
      );
      if (row) {
        row.state = "done";
        row.detail = `${jobs.length} offre${jobs.length > 1 ? "s" : ""} lue${jobs.length > 1 ? "s" : ""}, ${row.newOffers} nouvelle${row.newOffers > 1 ? "s" : ""}.`;
      }
    } catch (error) {
      if (row) {
        row.state = "blocked";
        row.detail = `${(error as Error).message}. Collez l'offre à la main si besoin.`;
      }
      status.message = `${source.label} n'a pas pu être lu.`;
    }
  }

  status.running = false;
  status.finishedAt = new Date().toISOString();
  status.site = "";
  status.delaySeconds = 0;
  status.message = `Recherche terminée : ${status.newOffers} nouvelle${status.newOffers > 1 ? "s" : ""} offre${status.newOffers > 1 ? "s" : ""}. Total publié : ${status.totalOffers}.`;
  publishJobs();
  return status;
}
