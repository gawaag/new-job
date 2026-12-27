import type { DateFilter, Job, SearchCriteria } from "./types";

export type { DateFilter };

export type OfferSort = "newest" | "oldest";

export type SearchPreset = {
  id: string;
  label: string;
  group: "Métier" | "Ville" | "Contrat" | "Combinaison";
  criteria: SearchCriteria;
};

const STOP = new Set(
  "le la les un une des de du et en au aux pour dans sur par avec sans ce cet cette ces son sa ses leur leurs qui que quoi dont ou où a à est sont d l h f hf fh".split(
    " ",
  ),
);

const CITY_HINTS: Record<string, string[]> = {
  paris: ["paris", "75"],
  lyon: ["lyon"],
  lille: ["lille"],
  marseille: ["marseille"],
  rennes: ["rennes"],
  nantes: ["nantes"],
  toulouse: ["toulouse"],
  bordeaux: ["bordeaux"],
  "ile de france": ["ile de france", "paris", "75", "77", "78", "91", "92", "93", "94", "95"],
};

export const DATE_FILTERS: Array<{ id: DateFilter; label: string }> = [
  { id: "all", label: "Toutes" },
  { id: "today", label: "Aujourd'hui" },
  { id: "yesterday", label: "Hier" },
  { id: "week", label: "Cette semaine" },
  { id: "month", label: "Ce mois" },
];

function criteria(what: string, city = "", contract = ""): SearchCriteria {
  return { what, city, country: "France", contract };
}

export const SEARCH_PRESETS: SearchPreset[] = [
  { id: "cdg", label: "Contrôleur de gestion", group: "Métier", criteria: criteria("contrôleur de gestion") },
  { id: "cf", label: "Contrôleur financier", group: "Métier", criteria: criteria("contrôleur financier") },
  { id: "audit", label: "Audit", group: "Métier", criteria: criteria("audit") },
  { id: "auditeur", label: "Auditeur interne", group: "Métier", criteria: criteria("auditeur interne") },
  { id: "comptable", label: "Comptable", group: "Métier", criteria: criteria("comptable") },
  { id: "fbp", label: "Finance business partner", group: "Métier", criteria: criteria("finance business partner") },
  { id: "chef", label: "Chef de mission", group: "Métier", criteria: criteria("chef de mission") },
  { id: "daf", label: "DAF / responsable financier", group: "Métier", criteria: criteria("responsable financier") },
  { id: "paris", label: "Paris", group: "Ville", criteria: criteria("", "Paris") },
  { id: "lyon", label: "Lyon", group: "Ville", criteria: criteria("", "Lyon") },
  { id: "lille", label: "Lille", group: "Ville", criteria: criteria("", "Lille") },
  { id: "marseille", label: "Marseille", group: "Ville", criteria: criteria("", "Marseille") },
  { id: "rennes", label: "Rennes", group: "Ville", criteria: criteria("", "Rennes") },
  { id: "idf", label: "Île-de-France", group: "Ville", criteria: criteria("", "Île-de-France") },
  { id: "cdi", label: "CDI", group: "Contrat", criteria: criteria("", "", "CDI") },
  { id: "cdd", label: "CDD", group: "Contrat", criteria: criteria("", "", "CDD") },
  { id: "interim", label: "Intérim", group: "Contrat", criteria: criteria("", "", "interim") },
  { id: "stage", label: "Stage", group: "Contrat", criteria: criteria("", "", "stage") },
  { id: "alternance", label: "Alternance", group: "Contrat", criteria: criteria("", "", "alternance") },
  { id: "cdg-paris-cdi", label: "Contrôleur de gestion · Paris · CDI", group: "Combinaison", criteria: criteria("contrôleur de gestion", "Paris", "CDI") },
  { id: "cdg-lyon-cdi", label: "Contrôleur de gestion · Lyon · CDI", group: "Combinaison", criteria: criteria("contrôleur de gestion", "Lyon", "CDI") },
  { id: "cdg-lille", label: "Contrôleur de gestion · Lille", group: "Combinaison", criteria: criteria("contrôleur de gestion", "Lille") },
  { id: "cdg-idf", label: "Contrôleur de gestion · Île-de-France", group: "Combinaison", criteria: criteria("contrôleur de gestion", "Île-de-France") },
  { id: "cf-paris-cdi", label: "Contrôleur financier · Paris · CDI", group: "Combinaison", criteria: criteria("contrôleur financier", "Paris", "CDI") },
  { id: "cf-lyon", label: "Contrôleur financier · Lyon", group: "Combinaison", criteria: criteria("contrôleur financier", "Lyon") },
  { id: "audit-paris-cdi", label: "Audit · Paris · CDI", group: "Combinaison", criteria: criteria("audit", "Paris", "CDI") },
  { id: "audit-lyon", label: "Audit · Lyon", group: "Combinaison", criteria: criteria("audit", "Lyon") },
  { id: "comptable-paris-cdi", label: "Comptable · Paris · CDI", group: "Combinaison", criteria: criteria("comptable", "Paris", "CDI") },
  { id: "comptable-lille", label: "Comptable · Lille", group: "Combinaison", criteria: criteria("comptable", "Lille") },
  { id: "cdg-cdd", label: "Contrôleur de gestion · CDD", group: "Combinaison", criteria: criteria("contrôleur de gestion", "", "CDD") },
  { id: "cdg-interim", label: "Contrôleur de gestion · Intérim", group: "Combinaison", criteria: criteria("contrôleur de gestion", "", "interim") },
  { id: "stage-finance", label: "Stage finance · Paris", group: "Combinaison", criteria: criteria("finance", "Paris", "stage") },
  { id: "alternance-cdg", label: "Alternance contrôle de gestion", group: "Combinaison", criteria: criteria("contrôle de gestion", "", "alternance") },
  { id: "comptable-cdd", label: "Comptable · CDD", group: "Combinaison", criteria: criteria("comptable", "", "CDD") },
  { id: "audit-marseille", label: "Audit · Marseille", group: "Combinaison", criteria: criteria("audit", "Marseille") },
];

export function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function tokens(value: string) {
  return fold(value)
    .split(" ")
    .filter((token) => token.length > 1 && !STOP.has(token));
}

function haystack(job: Pick<Job, "title" | "company" | "location" | "contract" | "description">) {
  return fold(`${job.title} ${job.company} ${job.location} ${job.contract} ${job.description}`);
}

function tokenHits(hay: string, token: string) {
  if (hay.includes(token)) return true;
  if (token.length < 5) return false;
  return hay.split(" ").some((word) => word.startsWith(token) || (word.length >= 5 && token.startsWith(word)));
}

function cityHints(city: string) {
  const folded = fold(city);
  if (!folded) return [];
  return CITY_HINTS[folded] || [folded];
}

function locationHay(job: Pick<Job, "title" | "location" | "description">) {
  return fold(`${job.location} ${job.title} ${job.description}`);
}

export function jobMatchesCity(job: Pick<Job, "title" | "location" | "description">, city: string) {
  const hints = cityHints(city);
  if (!hints.length) return true;
  const hay = locationHay(job);
  const locTokens = new Set(fold(job.location).split(" ").filter(Boolean));
  return hints.some((hint) => {
    if (/^\d{2,3}$/.test(hint)) return locTokens.has(hint);
    return hay.includes(hint);
  });
}

export function jobMatchesContract(job: Pick<Job, "title" | "contract" | "description">, wanted: string) {
  if (!wanted) return true;
  const hay = fold(`${job.contract} ${job.title} ${job.description}`);
  const needle = fold(wanted);
  if (needle === "interim") return /interim|mission/.test(hay);
  if (needle === "alternance") return /alternance|apprentissage|professionnalisation/.test(hay);
  if (needle === "stage") return /\bstage\b|\bstagiaire\b/.test(hay);
  if (needle === "cdi") return /\bcdi\b/.test(hay);
  if (needle === "cdd") return /\bcdd\b/.test(hay);
  return hay.includes(needle);
}

export function jobMatchesWhat(job: Pick<Job, "title" | "company" | "location" | "contract" | "description">, what: string) {
  const wanted = tokens(what);
  if (!wanted.length) return true;
  const hay = haystack(job);
  return wanted.every((token) => tokenHits(hay, token));
}

export function jobMatchesCountry(job: Pick<Job, "location" | "description">, country: string) {
  const folded = fold(country);
  if (!folded || folded === "france") return true;
  return fold(`${job.location} ${job.description}`).includes(folded);
}

export function jobMatchesSearch(job: Job, search: SearchCriteria) {
  return (
    jobMatchesWhat(job, search.what) &&
    jobMatchesCity(job, search.city) &&
    jobMatchesCountry(job, search.country) &&
    jobMatchesContract(job, search.contract)
  );
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function startOfWeekMonday(date: Date) {
  const day = date.getDay();
  const diff = day === 0 ? 6 : day - 1;
  return startOfDay(addDays(date, -diff));
}

export function parsePostedAt(raw: string | undefined, now = new Date()): Date | null {
  const value = (raw || "").trim();
  if (!value) return null;

  const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
    return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
  }

  const french = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (french) {
    return new Date(Number(french[3]), Number(french[2]) - 1, Number(french[1]));
  }

  const folded = fold(value);
  if (!folded) return null;
  if (/\baujourd hui\b|\baujourdhui\b|\btoday\b/.test(folded)) return startOfDay(now);
  if (/\bhier\b|\byesterday\b/.test(folded)) return startOfDay(addDays(now, -1));
  const daysAgo = folded.match(/\bil y a (\d+) jours?\b/) || folded.match(/\b(\d+) jours?\b/);
  if (daysAgo && /il y a|publie|jour/.test(folded)) {
    return startOfDay(addDays(now, -Number(daysAgo[1])));
  }
  if (/\bcette semaine\b/.test(folded)) return startOfWeekMonday(now);
  if (/\bce mois\b/.test(folded)) return new Date(now.getFullYear(), now.getMonth(), 1);
  return null;
}

export function normalizeDateFilter(value: unknown): DateFilter {
  if (value === "today" || value === "yesterday" || value === "week" || value === "month") return value;
  return "all";
}

export function normalizeOfferSort(value: unknown): OfferSort {
  return value === "oldest" ? "oldest" : "newest";
}

export function jobOfferDate(job: Pick<Job, "posted_at" | "scraped_at">, now = new Date()): Date | null {
  return parsePostedAt(job.posted_at, now) || parsePostedAt(job.scraped_at, now);
}

export function compareJobsByDate(
  a: Pick<Job, "posted_at" | "scraped_at"> & { id?: number },
  b: Pick<Job, "posted_at" | "scraped_at"> & { id?: number },
  sort: OfferSort,
  now = new Date(),
) {
  const aTime = jobOfferDate(a, now)?.getTime() ?? null;
  const bTime = jobOfferDate(b, now)?.getTime() ?? null;
  if (aTime == null && bTime == null) return (b.id ?? 0) - (a.id ?? 0);
  if (aTime == null) return 1;
  if (bTime == null) return -1;
  if (aTime !== bTime) return sort === "newest" ? bTime - aTime : aTime - bTime;
  return (b.id ?? 0) - (a.id ?? 0);
}

export function jobMatchesDate(job: Pick<Job, "posted_at">, filter: DateFilter, now = new Date()) {
  if (filter === "all") return true;
  const posted = parsePostedAt(job.posted_at, now);
  if (!posted) return false;
  const postedDay = startOfDay(posted);
  const today = startOfDay(now);
  if (filter === "today") return postedDay.getTime() === today.getTime();
  if (filter === "yesterday") return postedDay.getTime() === startOfDay(addDays(today, -1)).getTime();
  if (filter === "week") {
    const start = startOfWeekMonday(today);
    const end = addDays(start, 7);
    return postedDay >= start && postedDay < end;
  }
  return postedDay.getFullYear() === today.getFullYear() && postedDay.getMonth() === today.getMonth();
}

function oldestDayForFilter(filter: DateFilter, now: Date) {
  const today = startOfDay(now);
  if (filter === "today") return today;
  if (filter === "yesterday") return startOfDay(addDays(today, -1));
  if (filter === "week") return startOfWeekMonday(today);
  if (filter === "month") return new Date(today.getFullYear(), today.getMonth(), 1);
  return null;
}

export function listingPageIsPastDateFilter(
  jobs: Array<Pick<Job, "posted_at">>,
  filter: DateFilter,
  now = new Date(),
) {
  const oldest = oldestDayForFilter(filter, now);
  if (!oldest || !jobs.length) return false;
  const dated = jobs
    .map((job) => parsePostedAt(job.posted_at, now))
    .filter((value): value is Date => Boolean(value));
  if (!dated.length) return false;
  return dated.every((posted) => startOfDay(posted) < oldest);
}

export function emptySearch(): SearchCriteria {
  return { what: "", city: "", country: "France", contract: "", posted: "all" };
}

export function searchIsEmpty(search: SearchCriteria) {
  return !search.what.trim() && !search.city.trim() && !search.contract.trim() && (!search.country.trim() || fold(search.country) === "france");
}
