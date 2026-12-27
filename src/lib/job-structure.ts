import type { Job } from "./types";

export type StructuredOffer = {
  title: string;
  company: string;
  location: string;
  postedAt: string;
  contract: string;
  remote: string;
  salary: string;
  missions: string[];
  tools: string[];
  profile: string;
  original: string;
  summary: string;
};

const MISSING = "Non précisé";

const TOOL_PATTERNS: Array<{ label: string; test: RegExp }> = [
  { label: "Excel", test: /\bexcel\b/i },
  { label: "SAP", test: /\bsap\b/i },
  { label: "Cegid", test: /\bcegid\b/i },
  { label: "Power BI", test: /power\s*bi/i },
  { label: "Power Query", test: /power\s*query/i },
  { label: "Anaplan", test: /\banaplan\b/i },
  { label: "Oracle", test: /\boracle\b/i },
  { label: "Sage", test: /\bsage\b/i },
  { label: "Tableau", test: /\btableau\b/i },
  { label: "SQL", test: /\bsql\b/i },
  { label: "VBA", test: /\bvba\b/i },
  { label: "ERP", test: /\berp\b/i },
  { label: "Anglais", test: /\banglais\b/i },
  { label: "Comptabilité générale", test: /comptabilit[ée] g[ée]n[ée]rale/i },
  { label: "Contrôle financier", test: /contr[ôo]le financier/i },
  { label: "Audit", test: /\baudit\b/i },
  { label: "DSCG", test: /\bdscg\b/i },
  { label: "TVA", test: /\btva\b/i },
];

function clean(value: string) {
  return value.replace(/\s+/g, " ").replace(/\s+([,.;:!?])/g, "$1").trim();
}

function missing(value: string) {
  return clean(value) || MISSING;
}

function formatPostedAt(value: string) {
  const raw = clean(value);
  if (!raw) return MISSING;
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  return raw;
}

function extractContract(job: Job, text: string) {
  const fromText = text.match(/\b(CDI|CDD|intérim|interim|stage|alternance|freelance)\b/i);
  if (fromText) return fromText[1].toUpperCase() === "INTERIM" ? "Intérim" : fromText[1].toUpperCase();
  const raw = clean(job.contract);
  if (!raw || /non renseigné/i.test(raw)) return MISSING;
  if (/full[_\s-]?time/i.test(raw)) return "Temps plein";
  return raw;
}

function extractRemote(text: string) {
  const days = text.match(/t[ée]l[ée]travail[^.]{0,80}?(\d+)\s*jours?/i) || text.match(/(\d+)\s*jours?\s*(?:par semaine)?[^.]{0,40}t[ée]l[ée]travail/i);
  if (days) return `Partiel, jusqu'à ${days[1]} jour${Number(days[1]) > 1 ? "s" : ""} par semaine`;
  if (/pas de t[ée]l[ée]travail|sans t[ée]l[ée]travail|100\s*%\s*pr[ée]sentiel/i.test(text)) return "Non";
  if (/t[ée]l[ée]travail\s*(possible|autoris|accept)|full remote|t[ée]l[ée]travail complet/i.test(text)) {
    return /full remote|complet/i.test(text) ? "Oui" : "Partiel";
  }
  if (/t[ée]l[ée]travail/i.test(text)) return "Mentionné, détail non précisé";
  return MISSING;
}

function extractSalary(text: string) {
  const match =
    text.match(/r[ée]mun[ée]ration[^.]{0,80}?(\d[\d\s.,]*\s*(?:k€|k\s*€|€|euros?)[^.]{0,40})/i) ||
    text.match(/salaire[^.]{0,80}?(\d[\d\s.,]*\s*(?:k€|k\s*€|€|euros?)[^.]{0,40})/i) ||
    text.match(/(\d[\d\s.,]*\s*(?:k€|k\s*€)\s*(?:brut)?[^.]{0,30})/i);
  return match ? clean(match[1] || match[0]) : MISSING;
}

function sectionAfter(text: string, starts: RegExp, stops: RegExp) {
  const start = text.search(starts);
  if (start < 0) return "";
  const sliced = text.slice(start).replace(starts, "");
  const end = sliced.search(stops);
  return clean(end >= 0 ? sliced.slice(0, end) : sliced);
}

function splitItems(block: string) {
  if (!block) return [];
  const dashed = block
    .split(/\s+-\s+|•|\n+/)
    .map((item) => clean(item.replace(/^vos missions\s*:?\s*/i, "")))
    .filter((item) => item.length > 24);
  if (dashed.length >= 2) return dashed.slice(0, 12);
  return block
    .split(/(?<=[.!?])\s+/)
    .map(clean)
    .filter((item) => item.length > 24)
    .slice(0, 12);
}

function looksLikeMission(item: string) {
  return /^(assurer|piloter|r[ée]aliser|prendre|produire|participer|contribuer|analyser|suivre|coordonner|g[ée]rer|mettre|accompagner|animer|d[ée]velopper|[ée]tablir)/i.test(
    item,
  );
}

function extractMissions(text: string) {
  const block = sectionAfter(
    text,
    /(?:vos missions\s*:?|missions\s*:|responsabilit[ée]s\s*:|vous aurez notamment pour responsabilit[ée]s\s*:)/i,
    /(?:conditions\s*:|description du profil|profil recherch|salaire et avantages|l['’]entreprise\s*:)/i,
  );
  const prepared = block.replace(
    /:\s+(?=(?:Assurer|Piloter|R[ée]aliser|Prendre|Produire|Participer|Contribuer|Analyser|Suivre|Coordonner|G[ée]rer|Mettre|Accompagner|Animer|D[ée]velopper|[ÉE]tablir)\b)/g,
    ". ",
  );
  const items = splitItems(prepared)
    .map((item) => item.replace(/^[:\-–]\s*/, ""))
    .filter((item) => looksLikeMission(item) || item.length > 40);
  const missions = items.filter((item) => !/rattach[ée]|vous aurez notamment/i.test(item) || looksLikeMission(item));
  if (missions.length) return missions;
  return splitItems(text).filter(looksLikeMission).slice(0, 8);
}

function extractLocation(job: Job, text: string) {
  const base = clean(job.location);
  const extras: string[] = [];
  for (const match of text.matchAll(/\b(Eure|Normandie|Île-de-France|Ile-de-France)\b/gi)) {
    const label = match[1];
    if (!base.toLowerCase().includes(label.toLowerCase()) && !extras.some((item) => item.toLowerCase() === label.toLowerCase())) {
      extras.push(label);
    }
  }
  return missing([base, ...extras].filter(Boolean).join(" · "));
}

function extractProfile(text: string) {
  const block = sectionAfter(
    text,
    /(?:description du profil|profil recherch[ée]|vous êtes diplôm)/i,
    /(?:salaire et avantages|l['’]entreprise\s*:|conditions\s*:)/i,
  );
  return missing(block);
}

function extractTools(text: string) {
  return TOOL_PATTERNS.filter((item) => item.test.test(text)).map((item) => item.label);
}

export function structureOffer(job: Job): StructuredOffer {
  const original = clean(job.description || "");
  const text = original;
  const missions = extractMissions(text);
  const tools = extractTools(text);
  const structured: StructuredOffer = {
    title: missing(job.title),
    company: missing(job.company),
    location: extractLocation(job, text),
    postedAt: formatPostedAt(job.posted_at),
    contract: extractContract(job, text),
    remote: extractRemote(text),
    salary: extractSalary(text),
    missions: missions.length ? missions : [MISSING],
    tools: tools.length ? tools : [MISSING],
    profile: extractProfile(text),
    original: original || MISSING,
    summary: "",
  };
  structured.summary = [
    `Titre : ${structured.title}`,
    `Entreprise : ${structured.company}`,
    `Ville / lieu : ${structured.location}`,
    `Date de publication : ${structured.postedAt}`,
    `Contrat : ${structured.contract}`,
    `Télétravail : ${structured.remote}`,
    `Salaire : ${structured.salary}`,
    "",
    "Missions :",
    ...structured.missions.map((item) => `- ${item}`),
    "",
    `Outils / compétences : ${structured.tools.join(", ")}`,
    "",
    `Profil recherché : ${structured.profile}`,
    job.url ? `Lien : ${job.url}` : "",
  ]
    .filter((line, index, arr) => !(line === "" && arr[index - 1] === ""))
    .join("\n");
  return structured;
}
