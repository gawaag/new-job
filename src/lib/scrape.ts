import * as cheerio from "cheerio";
import {
  DAILY_JOB_CAP,
  LISTING_PAGE_SIZE,
  SCRAPE_DELAY_MS_MAX,
  SCRAPE_DELAY_MS_MIN,
  USER_AGENT,
} from "./config";
import { finishScrapeRun, listUsersWithCv, getCv, startScrapeRun, upsertJob } from "./db";
import { jobMatchesDate, listingPageIsPastDateFilter, normalizeDateFilter, type DateFilter } from "./job-search";
import { searchQueriesForUser } from "./match";
import {
  helloWorkEasyApplyFromHtml,
  jobTeaserEasyApplyFromText,
  linkedInEasyApplyFromHtml,
  textLooksSimplifiedApply,
  type EasyApplyFlag,
} from "./simplified-apply";
import type { SearchCriteria } from "./types";

export type ScrapedJob = {
  source: string;
  source_id: string;
  title: string;
  company: string;
  location: string;
  contract: string;
  description: string;
  url: string;
  posted_at: string;
  easy_apply?: EasyApplyFlag;
};

type FetchSession = {
  cookies: Map<string, string>;
};

type PublicPage = {
  ok: boolean;
  status: number;
  text: string;
  url: string;
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function nextPoliteDelayMs() {
  const span = SCRAPE_DELAY_MS_MAX - SCRAPE_DELAY_MS_MIN;
  return SCRAPE_DELAY_MS_MIN + Math.floor(Math.random() * (span + 1));
}

async function politeDelay(onWait?: (seconds: number) => void) {
  const ms = nextPoliteDelayMs();
  onWait?.(Math.round(ms / 1000));
  return sleep(ms);
}

function rememberCookies(session: FetchSession, res: Response) {
  const raw = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  for (const cookie of raw) {
    const pair = cookie.split(";")[0];
    const eq = pair.indexOf("=");
    if (eq > 0) session.cookies.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
  }
}

function cookieHeader(session: FetchSession) {
  return [...session.cookies.entries()].map(([name, value]) => `${name}=${value}`).join("; ");
}

async function fetchPublic(
  url: string,
  session?: FetchSession,
  extraHeaders: Record<string, string> = {},
): Promise<PublicPage> {
  const headers: Record<string, string> = {
    "User-Agent": USER_AGENT,
    Accept: extraHeaders.Accept || "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "fr-FR,fr;q=0.9",
    ...extraHeaders,
  };
  if (session?.cookies.size) headers.Cookie = cookieHeader(session);
  const res = await fetch(url, {
    headers,
    redirect: extraHeaders["X-Requested-With"] ? "manual" : "follow",
    signal: AbortSignal.timeout(25000),
  });
  if (session) rememberCookies(session, res);
  const text = await res.text();
  return { ok: res.ok, status: res.status, text, url: res.url };
}

function stripHtml(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&")
    .replace(/&eacute;/g, "é")
    .replace(/\s+/g, " ")
    .trim();
}

const FT_CONTRACT: Record<string, string> = {
  cdi: "CDI",
  cdd: "CDD",
  interim: "MIS",
  intérim: "MIS",
  stage: "SAI",
  alternance: "E2",
};

function contractMatches(jobContract: string, wanted: string) {
  if (!wanted) return true;
  const hay = jobContract.toLowerCase();
  const needle = wanted.toLowerCase();
  if (needle === "interim" || needle === "intérim") return /intérim|interim|mission/.test(hay);
  if (needle === "alternance") return /alternance|apprentissage|professionnalisation/.test(hay);
  return hay.includes(needle);
}

function keepJobsForDate(jobs: ScrapedJob[], dateFilter: DateFilter) {
  if (dateFilter === "all") return jobs;
  return jobs.filter((job) => jobMatchesDate(job, dateFilter));
}

function parseFranceTravailTotal(html: string) {
  const match = html.match(/(\d[\d\s\u00a0]*)\s*offres?/i);
  if (!match) return 0;
  return Number(match[1].replace(/[^\d]/g, "")) || 0;
}

function listingHtmlFromFranceTravail(text: string) {
  const trimmed = text.trim();
  if (!trimmed.startsWith("{")) return text;
  try {
    const data = JSON.parse(trimmed) as { _tapestry?: { content?: Array<[string, string]> } };
    const chunks = data._tapestry?.content;
    if (!Array.isArray(chunks)) return text;
    return `<ul>${chunks.map((item) => (Array.isArray(item) ? String(item[1] || "") : "")).join("\n")}</ul>`;
  } catch {
    return text;
  }
}

function parseFranceTravailCards(html: string, contract: string) {
  const $ = cheerio.load(listingHtmlFromFranceTravail(html));
  const jobs: ScrapedJob[] = [];
  $("li[data-id-offre]").each((_, el) => {
    const id = $(el).attr("data-id-offre") || "";
    const title = $(el).find(".media-heading-title, h2.media-heading").first().text().replace(/\s+/g, " ").trim();
    const sub = $(el).find("p.subtext").first().text().replace(/\s+/g, " ").trim();
    const parts = sub.split(/\s+-\s+/).map((part) => part.trim()).filter(Boolean);
    const company = parts.length >= 2 && !/^\d{2,3}$/.test(parts[0]) ? parts[0] : "";
    const location = company ? parts.slice(1).join(" - ") : parts.join(" - ");
    const description = $(el).find("p.description").first().text().replace(/\s+/g, " ").trim();
    const jobContract = $(el).find("p.contrat").first().text().replace(/\s+/g, " ").trim();
    const posted = $(el).find("p.date").first().text().replace(/\s+/g, " ").trim();
    if (!id || !title) return;
    if (!contractMatches(jobContract, contract)) return;
    jobs.push({
      source: "francetravail",
      source_id: id,
      title,
      company: company || "",
      location: location || "",
      contract: jobContract,
      description,
      url: `https://candidat.francetravail.fr/offres/recherche/detail/${id}`,
      posted_at: posted,
    });
  });
  return jobs;
}

function franceTravailSearchUrl(what: string, where: string, contract: string) {
  const params = new URLSearchParams({
    motsCles: what,
    offresPartenaires: "true",
    tri: "1",
  });
  if (where) params.set("lieux", where);
  const ftContract = FT_CONTRACT[contract.toLowerCase()];
  if (ftContract) params.set("typeContrat", ftContract);
  return `https://candidat.francetravail.fr/offres/recherche?${params.toString()}`;
}

function nextFranceTravailPath(html: string) {
  return (html.match(/\/offres\/(?:emploi|recherche)\.rechercheoffre:afficherplusderesultats\/[^"' ]+/) || [])[0] || "";
}

function franceTravailPathForRange(template: string, start: number) {
  const end = start + LISTING_PAGE_SIZE - 1;
  return template.replace(/afficherplusderesultats\/\d+-\d+\//, `afficherplusderesultats/${start}-${end}/`);
}

export async function scrapeFranceTravail(
  what: string,
  where: string,
  limit: number,
  contract = "",
  onBatch?: (jobs: ScrapedJob[]) => void,
  onWait?: (seconds: number) => void,
  dateFilter: DateFilter = "all",
): Promise<ScrapedJob[]> {
  const posted = normalizeDateFilter(dateFilter);
  const session: FetchSession = { cookies: new Map() };
  const page = await fetchPublic(franceTravailSearchUrl(what, where, contract), session);
  if (!page.ok) {
    throw new Error(`France Travail a répondu ${page.status}`);
  }
  const jobs: ScrapedJob[] = [];
  const seen = new Set<string>();
  const addJobs = (batch: ScrapedJob[]) => {
    for (const job of batch) {
      if (seen.has(job.source_id) || jobs.length >= limit) continue;
      seen.add(job.source_id);
      jobs.push(job);
    }
  };
  const firstPage = parseFranceTravailCards(page.text, contract);
  addJobs(keepJobsForDate(firstPage, posted));
  onBatch?.(jobs);
  const total = parseFranceTravailTotal(page.text);
  console.log(`France Travail « ${what} » : ${total || "?"} offre(s) publiques, ${jobs.length} lue(s) sur la 1re page`);
  if (listingPageIsPastDateFilter(firstPage, posted)) return jobs;
  const nextPath = nextFranceTravailPath(page.text);
  let start = LISTING_PAGE_SIZE;
  while (jobs.length < limit && nextPath && (!total || start < total)) {
    await politeDelay(onWait);
    const nextUrl = `https://candidat.francetravail.fr${franceTravailPathForRange(nextPath, start)}`;
    const next = await fetchPublic(nextUrl, session, {
      Accept: "text/html, */*; q=0.01",
      "X-Requested-With": "XMLHttpRequest",
      Referer: page.url,
    });
    if (!next.ok) {
      console.log(`France Travail pagination arrêtée : HTTP ${next.status}`);
      break;
    }
    const parsed = parseFranceTravailCards(next.text, contract);
    if (!parsed.length) break;
    const batch = keepJobsForDate(parsed, posted);
    const before = jobs.length;
    addJobs(batch);
    if (jobs.length > before) onBatch?.(jobs.slice(before));
    console.log(`France Travail « ${what} » : ${jobs.length} offre(s) lue(s)`);
    if (listingPageIsPastDateFilter(parsed, posted)) break;
    if (jobs.length === before && posted === "all") break;
    start += LISTING_PAGE_SIZE;
  }
  return jobs;
}

type MeteojobOffer = {
  id?: string | number;
  title?: string;
  description?: string;
  publicationDate?: string;
  contractTypes?: string[];
  company?: { name?: string };
  locations?: Array<{ name?: string; admin2Label?: string }>;
  labels?: { contractTypeList?: Array<{ value?: string }> };
  url?: { jobOffer?: string };
};

function parseMeteojobListing(html: string) {
  const match = html.match(/<script id="candidate-front-state" type="application\/json">([\s\S]*?)<\/script>/);
  if (!match) return { total: 0, jobs: [] as ScrapedJob[] };
  try {
    const state = JSON.parse(match[1]) as { "app:search:offers"?: { total?: number; content?: MeteojobOffer[] } };
    const offers = state["app:search:offers"];
    const jobs: ScrapedJob[] = [];
    for (const offer of offers?.content || []) {
      const id = String(offer.id || "");
      const title = String(offer.title || "").trim();
      if (!id || !title) continue;
      const contract =
        offer.labels?.contractTypeList?.map((item) => item.value).filter(Boolean).join(", ") ||
        (offer.contractTypes || []).join(", ");
      const location = offer.locations?.[0]?.name || offer.locations?.[0]?.admin2Label || "";
      const href = offer.url?.jobOffer || `/jobs/${id}`;
      jobs.push({
        source: "meteojob",
        source_id: id,
        title,
        company: offer.company?.name || "",
        location,
        contract,
        description: stripHtml(String(offer.description || "")),
        url: href.startsWith("http") ? href : `https://www.meteojob.com${href}`,
        posted_at: offer.publicationDate || "",
      });
    }
    return { total: Number(offers?.total || 0), jobs };
  } catch {
    return { total: 0, jobs: [] as ScrapedJob[] };
  }
}

export async function scrapeMeteojob(
  what: string,
  where: string,
  limit: number,
  contract = "",
  onBatch?: (jobs: ScrapedJob[]) => void,
  onWait?: (seconds: number) => void,
  dateFilter: DateFilter = "all",
): Promise<ScrapedJob[]> {
  const posted = normalizeDateFilter(dateFilter);
  const jobs: ScrapedJob[] = [];
  const seen = new Set<string>();
  let pageNumber = 1;
  let total = 0;
  while (jobs.length < limit) {
    if (pageNumber > 1) await politeDelay(onWait);
    const params = new URLSearchParams({ what, where: where || "France" });
    if (pageNumber > 1) params.set("page", String(pageNumber));
    const listUrl = `https://www.meteojob.com/jobs?${params.toString()}`;
    const page = await fetchPublic(listUrl);
    if (!page.ok) {
      if (pageNumber === 1) throw new Error(`Meteojob a répondu ${page.status}`);
      console.log(`Meteojob pagination arrêtée : HTTP ${page.status}`);
      break;
    }
    const parsed = parseMeteojobListing(page.text);
    if (pageNumber === 1) {
      total = parsed.total;
      console.log(`Meteojob « ${what} » : ${total || "?"} offre(s) publiques`);
    }
    if (!parsed.jobs.length) break;
    let added = 0;
    const batch: ScrapedJob[] = [];
    for (const job of keepJobsForDate(parsed.jobs, posted)) {
      if (seen.has(job.source_id) || jobs.length >= limit) continue;
      if (!contractMatches(job.contract, contract)) continue;
      seen.add(job.source_id);
      jobs.push(job);
      batch.push(job);
      added += 1;
    }
    if (batch.length) onBatch?.(batch);
    console.log(`Meteojob « ${what} » : ${jobs.length} offre(s) lue(s)`);
    if (listingPageIsPastDateFilter(parsed.jobs, posted)) break;
    if (!added && posted === "all") break;
    if (total && pageNumber * LISTING_PAGE_SIZE >= total) break;
    pageNumber += 1;
  }
  return jobs;
}

function parseHelloWorkCards(html: string, contract: string) {
  const $ = cheerio.load(html);
  const jobs: ScrapedJob[] = [];
  $('[data-cy="serpCard"]').each((_, el) => {
    const card = $(el);
    const link = card.find('a[data-cy="offerTitle"]').first();
    const href = link.attr("href") || "";
    const id = (href.match(/\/emplois\/(\d+)/) || [])[1] || "";
    const title = card.find("h3 span").first().text().replace(/\s+/g, " ").trim();
    const company =
      card.find('input[name="company"]').attr("value") ||
      card.find("h3 span").eq(1).text().replace(/\s+/g, " ").trim();
    const location = card.find('[data-cy="localisationCard"]').first().text().replace(/\s+/g, " ").trim();
    const jobContract = card.find('[data-cy="contractCard"]').first().text().replace(/\s+/g, " ").trim();
    const posted = card.find(".typo-s").last().text().replace(/\s+/g, " ").trim();
    const description = (link.attr("aria-label") || `${title} ${company} ${location}`).replace(/\s+/g, " ").trim();
    const analytics = `${link.attr("data-analytics-values-param") || ""} ${card.html() || ""}`;
    const easyApply = helloWorkEasyApplyFromHtml(analytics);
    if (!id || !title) return;
    if (!contractMatches(jobContract, contract)) return;
    jobs.push({
      source: "hellowork",
      source_id: id,
      title,
      company: company || "",
      location,
      contract: jobContract,
      description,
      url: `https://www.hellowork.com/fr-fr/emplois/${id}.html`,
      posted_at: posted,
      ...(easyApply === undefined ? {} : { easy_apply: easyApply }),
    });
  });
  return jobs;
}

export async function scrapeHelloWork(
  what: string,
  where: string,
  limit: number,
  contract = "",
  onBatch?: (jobs: ScrapedJob[]) => void,
  onWait?: (seconds: number) => void,
  dateFilter: DateFilter = "all",
): Promise<ScrapedJob[]> {
  const posted = normalizeDateFilter(dateFilter);
  const jobs: ScrapedJob[] = [];
  const seen = new Set<string>();
  let pageNumber = 1;
  while (jobs.length < limit) {
    if (pageNumber > 1) await politeDelay(onWait);
    const params = new URLSearchParams({ k: what, l: where || "France" });
    if (pageNumber > 1) params.set("p", String(pageNumber));
    const page = await fetchPublic(`https://www.hellowork.com/fr-fr/emploi/recherche.html?${params.toString()}`);
    if (!page.ok) {
      if (pageNumber === 1) throw new Error(`HelloWork a répondu ${page.status}`);
      break;
    }
    const parsed = parseHelloWorkCards(page.text, contract);
    const batch = keepJobsForDate(parsed, posted).filter((job) => {
      if (seen.has(job.source_id) || jobs.length >= limit) return false;
      seen.add(job.source_id);
      jobs.push(job);
      return true;
    });
    if (batch.length) onBatch?.(batch);
    if (listingPageIsPastDateFilter(parsed, posted)) break;
    if (!parsed.length) break;
    if (!batch.length && posted === "all") break;
    if (parsed.length < 10) break;
    pageNumber += 1;
  }
  return jobs;
}

function parseLinkedInCards(html: string) {
  const $ = cheerio.load(html);
  const jobs: ScrapedJob[] = [];
  $(".job-search-card").each((_, el) => {
    const card = $(el);
    const urn = card.attr("data-entity-urn") || "";
    const id = (urn.match(/jobPosting:(\d+)/) || [])[1] || "";
    const title = card.find(".base-search-card__title").first().text().replace(/\s+/g, " ").trim();
    const company = card.find(".base-search-card__subtitle").first().text().replace(/\s+/g, " ").trim();
    const location = card.find(".job-search-card__location").first().text().replace(/\s+/g, " ").trim();
    const posted = card.find("time").attr("datetime") || card.find("time").text().replace(/\s+/g, " ").trim();
    const href = (card.find("a.base-card__full-link").attr("href") || "").split("?")[0];
    if (!id || !title) return;
    jobs.push({
      source: "linkedin",
      source_id: id,
      title,
      company,
      location,
      contract: "",
      description: [title, company, location].filter(Boolean).join(" · "),
      url: href || `https://www.linkedin.com/jobs/view/${id}`,
      posted_at: posted,
    });
  });
  return jobs;
}

export async function scrapeLinkedIn(
  what: string,
  where: string,
  limit: number,
  contract = "",
  onBatch?: (jobs: ScrapedJob[]) => void,
  onWait?: (seconds: number) => void,
  dateFilter: DateFilter = "all",
): Promise<ScrapedJob[]> {
  const posted = normalizeDateFilter(dateFilter);
  linkedInApplyBlocked = false;
  const jobs: ScrapedJob[] = [];
  const seen = new Set<string>();
  let start = 0;
  while (jobs.length < limit) {
    if (start > 0) await politeDelay(onWait);
    const params = new URLSearchParams({
      keywords: what,
      location: where || "France",
      start: String(start),
    });
    const page = await fetchPublic(`https://www.linkedin.com/jobs/search?${params.toString()}`);
    if (!page.ok) {
      if (start === 0) throw new Error(`LinkedIn a répondu ${page.status}`);
      break;
    }
    if (/authwall|challenge|captcha/i.test(page.text) && !page.text.includes("job-search-card")) {
      throw new Error("LinkedIn demande une connexion ou un contrôle anti-robot");
    }
    const parsed = parseLinkedInCards(page.text).filter((job) => contractMatches(`${job.title} ${job.contract}`, contract));
    const batch: ScrapedJob[] = [];
    for (const job of keepJobsForDate(parsed, posted)) {
      if (seen.has(job.source_id) || jobs.length >= limit) continue;
      seen.add(job.source_id);
      const classified = await classifyLinkedInJob(job);
      jobs.push(classified);
      batch.push(classified);
    }
    if (batch.length) onBatch?.(batch);
    if (listingPageIsPastDateFilter(parsed, posted)) break;
    if (!parsed.length) break;
    if (!batch.length && posted === "all") break;
    start += 25;
  }
  return jobs;
}

let linkedInApplyBlocked = false;

async function classifyLinkedInJob(job: ScrapedJob): Promise<ScrapedJob> {
  if (linkedInApplyBlocked || !job.source_id) return job;
  try {
    await sleep(1200 + Math.floor(Math.random() * 900));
    const page = await fetchPublic(`https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/${job.source_id}`);
    if (page.status === 429 || page.status === 999 || page.status === 403) {
      linkedInApplyBlocked = true;
      return job;
    }
    if (!page.ok) return job;
    const easyApply = linkedInEasyApplyFromHtml(page.text);
    return easyApply === undefined ? job : { ...job, easy_apply: easyApply };
  } catch {
    return job;
  }
}

function sourceLooksLike(source: string, url: string, needle: string) {
  return `${source} ${url}`.toLowerCase().includes(needle);
}

function detectImportedEasyApply(source: string, url: string, html: string, text: string): EasyApplyFlag | undefined {
  if (sourceLooksLike(source, url, "hellowork")) return helloWorkEasyApplyFromHtml(html);
  if (sourceLooksLike(source, url, "linkedin.")) return linkedInEasyApplyFromHtml(html);
  if (sourceLooksLike(source, url, "jobteaser")) return jobTeaserEasyApplyFromText(`${html} ${text}`);
  if (textLooksSimplifiedApply(`${html} ${text}`)) return 1;
  return undefined;
}

function parseJobPosting(html: string, fallbackUrl: string): ScrapedJob | null {
  const blocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  for (const block of blocks) {
    try {
      const data = JSON.parse(block[1]);
      const posting = Array.isArray(data) ? data.find((item) => item["@type"] === "JobPosting") : data;
      if (!posting || posting["@type"] !== "JobPosting") continue;
      const org = posting.hiringOrganization?.name || "";
      const loc =
        posting.jobLocation?.address?.addressLocality ||
        posting.jobLocation?.address?.addressRegion ||
        "";
      return {
        source: "url",
        source_id: posting.url || fallbackUrl,
        title: posting.title || "",
        company: org,
        location: loc,
        contract: posting.employmentType || "",
        description: stripHtml(String(posting.description || "")),
        url: posting.url || fallbackUrl,
        posted_at: posting.datePosted || "",
      };
    } catch {
      continue;
    }
  }
  return null;
}

export async function importJobFromUrl(rawUrl: string): Promise<ScrapedJob> {
  const url = rawUrl.trim();
  if (!/^https?:\/\//i.test(url)) throw new Error("Le lien doit commencer par http:// ou https://");
  const page = await fetchPublic(url);
  const host = new URL(url).hostname.replace(/^www\./, "");
  if (page.ok) {
    const jsonLd = parseJobPosting(page.text, url);
    if (jsonLd?.title) {
      const easyApply = detectImportedEasyApply(host, url, page.text, jsonLd.description);
      return { ...jsonLd, source: host, source_id: url, url, ...(easyApply === undefined ? {} : { easy_apply: easyApply }) };
    }
    const $ = cheerio.load(page.text);
    const title = $("meta[property='og:title']").attr("content") || $("title").first().text() || "Offre ajoutée";
    const description =
      $("meta[property='og:description']").attr("content") ||
      $("meta[name='description']").attr("content") ||
      "";
    const easyApply = detectImportedEasyApply(host, url, page.text, `${title} ${description}`);
    return {
      source: host,
      source_id: url,
      title: title.replace(/\s+/g, " ").trim(),
      company: "",
      location: "",
      contract: "",
      description: description.trim(),
      url,
      posted_at: "",
      ...(easyApply === undefined ? {} : { easy_apply: easyApply }),
    };
  }
  return {
    source: host,
    source_id: url,
    title: `Offre sur ${host}`,
    company: "",
    location: "",
    contract: "",
    description: "La page n'a pas pu être lue automatiquement. Ouvrez le lien original pour voir l'annonce.",
    url,
    posted_at: "",
  };
}

function expandQueries(queries: Array<{ what: string; where: string; contract: string }>) {
  const unique = new Map<string, { what: string; where: string; contract: string }>();
  for (const query of queries) {
    unique.set(`${query.what}|${query.where}|${query.contract}`.toLowerCase(), query);
    const folded = query.what
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
    if (folded.includes("controle") && folded.includes("gestion")) {
      const companion = folded.includes("controleur") ? "contrôle de gestion" : "contrôleur de gestion";
      unique.set(`${companion}|${query.where}|${query.contract}`.toLowerCase(), {
        what: companion,
        where: query.where,
        contract: query.contract,
      });
    }
  }
  return [...unique.values()];
}

export async function runDailyScrape(criteria?: SearchCriteria) {
  const runId = startScrapeRun();
  const notes: string[] = [];
  const seen = new Set<string>();
  let found = 0;
  try {
    const users = listUsersWithCv();
    const queries: Array<{ what: string; where: string; contract: string }> = [];
    if (criteria?.what) {
      const where = [criteria.city, criteria.country && criteria.country !== "France" ? criteria.country : ""]
        .filter(Boolean)
        .join(" ");
      queries.push({ what: criteria.what, where, contract: criteria.contract || "" });
    } else {
      for (const user of users) {
        const cv = getCv(user.id);
        for (const query of searchQueriesForUser(cv?.parsed || null, user.target_title, user.target_location)) {
          queries.push({ ...query, contract: user.target_contract || "" });
        }
      }
    }
    if (!queries.length) {
      queries.push({ what: "contrôleur de gestion", where: "", contract: "" });
    }
    const unique = expandQueries(queries);
    const posted = normalizeDateFilter(criteria?.posted);

    const collect = (jobs: ScrapedJob[]) => {
      for (const job of keepJobsForDate(jobs, posted)) {
        const key = `${job.source}|${job.source_id}|${job.url}`;
        upsertJob(job);
        if (!seen.has(key)) {
          seen.add(key);
          found += 1;
        }
        if (found >= DAILY_JOB_CAP) break;
      }
    };

    for (const query of unique) {
      if (found >= DAILY_JOB_CAP) break;
      try {
        const remaining = DAILY_JOB_CAP - found;
        const ft = await scrapeFranceTravail(query.what, query.where, remaining, query.contract, collect, undefined, posted);
        notes.push(`France Travail « ${query.what} » : ${ft.length} offre(s)`);
      } catch (error) {
        notes.push(`France Travail « ${query.what} » : ${(error as Error).message}`);
      }
      await politeDelay();
    }

    for (const query of unique) {
      if (found >= DAILY_JOB_CAP) break;
      try {
        const remaining = DAILY_JOB_CAP - found;
        const mj = await scrapeMeteojob(query.what, query.where, remaining, query.contract, collect, undefined, posted);
        notes.push(`Meteojob « ${query.what} » : ${mj.length} offre(s)`);
      } catch (error) {
        notes.push(`Meteojob « ${query.what} » : ${(error as Error).message}`);
      }
      await politeDelay();
    }

    finishScrapeRun(runId, "ok", found, notes.join(" | "));
    return { runId, found, notes };
  } catch (error) {
    finishScrapeRun(runId, "error", found, (error as Error).message);
    throw error;
  }
}
