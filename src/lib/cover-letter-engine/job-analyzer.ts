import type { JobAnalysis, JobOfferInput } from "./types";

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
  { label: "Python", test: /\bpython\b/i },
  { label: "PowerPoint", test: /\bpowerpoint\b/i },
  { label: "Word", test: /\b(microsoft\s+)?word\b/i },
  { label: "Microsoft Office", test: /microsoft\s+office|\bpack office\b/i },
  { label: "Salesforce", test: /\bsalesforce\b/i },
  { label: "Jira", test: /\bjira\b/i },
];

const BUSINESS_KEYWORDS = [
  "contrôle de gestion",
  "controle de gestion",
  "clôture mensuelle",
  "cloture mensuelle",
  "clôtures mensuelles",
  "clôture",
  "reporting",
  "budget",
  "forecast",
  "prévisions",
  "previsions",
  "écarts",
  "ecarts",
  "KPI",
  "trésorerie",
  "tresorerie",
  "audit",
  "comptabilité",
  "comptabilite",
  "pilotage",
  "performance",
  "coûts",
  "couts",
  "marge",
  "profitabilité",
  "business plan",
  "tableaux de bord",
  "analyse financière",
  "analyse financiere",
  "recrutement",
  "paie",
  "commerce",
  "vente",
  "développement",
  "developpement",
  "data",
  "projet",
  "qualité",
  "qualite",
  "supply chain",
  "logistique",
  "achats",
];

const STOP = new Set(
  "le la les un une des de du et en au aux pour dans sur par avec sans ce cet cette ces son sa ses leur leurs qui que quoi dont ou où a à est sont etre être plus moins tres très vous nous ils elles on je tu il elle d l the a an of and to in for on with from by".split(
    " ",
  ),
);

function compact(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export function cleanJobTitle(value: string) {
  return compact(
    value
      .replace(/\b[HF]\s*\/\s*[HF]\b/gi, " ")
      .replace(/\(\s*[HF]\s*\/\s*[HF]\s*\)/gi, " ")
      .replace(/\b(CDI|CDD|interim|intérim|stage|alternance|freelance)\b/gi, " ")
      .replace(/\b\d{5}\b/g, " ")
      .replace(/\s*[-–|,]\s*$/g, " "),
  );
}

export function cleanCompanyName(value: string) {
  let text = compact(value);
  if (!text) return "";
  text = text
    .replace(/\b[HF]\s*\/\s*[HF]\b/gi, " ")
    .replace(/\(\s*[HF]\s*\/\s*[HF]\s*\)/gi, " ")
    .replace(/\b(CDI|CDD|interim|intérim|stage|alternance|freelance|temps plein|full[- ]time)\b/gi, " ")
    .replace(/\b\d{5}\b/g, " ")
    .replace(/\b\d{2,3}\s*[-–]\s*\d{2}\b/g, " ")
    .replace(/\s*[-–,|]\s*(paris|lyon|marseille|toulouse|lille|nantes|bordeaux|nice|pau|poitiers|france)\b.*$/i, " ")
    .replace(
      /\b(soci[ée]t[ée]\s+(par actions simplifi[ée]e|à responsabilité limitée|a responsabilite limitee|anonyme)|s\.?a\.?s\.?u?\.?|s\.?a\.?r\.?l\.?|s\.?a\.?|eurl|snc|sci)\b/gi,
      " ",
    )
    .replace(/\b(groupe)?\s*$/i, (match) => match);
  text = compact(text.replace(/[\s,;:|/–-]+$/g, "").replace(/^[\s,;:|/–-]+/g, ""));
  const slash = text.split(/\s+\/\s+/);
  if (slash.length === 2 && slash[1].split(" ").length <= 3 && slash[1].length < 28) {
    text = slash[0];
  }
  if (text.length > 48) {
    const shortened = text.split(/\s[-–|]\s|,/)[0] || text;
    text = compact(shortened).slice(0, 48);
  }
  const letters = text.replace(/[^A-Za-zÀ-ÿ]/g, "");
  const upperRatio = letters ? letters.replace(/[^A-ZÀ-Ÿ]/g, "").length / letters.length : 0;
  if (upperRatio >= 0.78 && text.length > 3) {
    text = text
      .toLowerCase()
      .replace(/(^|[\s/'’-])([a-zà-ÿ])/g, (_, sep: string, char: string) => sep + char.toUpperCase())
      .replace(/\b(De|Du|Des|Et|La|Le|Les|D)\b/g, (word) => word.toLowerCase())
      .replace(/^./, (char) => char.toUpperCase());
  }
  return text;
}

export function extractContractType(job: JobOfferInput) {
  const blob = `${job.contract || ""} ${job.title || ""} ${job.description || ""}`;
  const match = blob.match(/\b(CDI|CDD|intérim|interim|stage|alternance|freelance|apprentissage)\b/i);
  if (!match) return compact(job.contract || "");
  const raw = match[1];
  if (/interim|intérim/i.test(raw)) return "Intérim";
  if (/^cdi$/i.test(raw)) return "CDI";
  if (/^cdd$/i.test(raw)) return "CDD";
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
}

export function extractSector(title: string, description: string) {
  const text = fold(`${title} ${description}`);
  if (/controle de gestion|controleur de gestion|finance|comptab|audit|budget|tresorerie/.test(text)) return "finance";
  if (/developpeur|developer|data|devops|informatique|logiciel|cyber|tech/.test(text)) return "tech";
  if (/commerc|vente|account manager|business developer|negoc/.test(text)) return "commerce";
  if (/\brh\b|recrut|talent|paie|ressources humaines/.test(text)) return "rh";
  if (/industrie|production|usine|supply|logistique|achat/.test(text)) return "industrie";
  if (/sante|hopital|infirm|medical|pharma/.test(text)) return "sante";
  if (/armee|ministere|collectivite|fonction publique|mairie/.test(text)) return "public";
  return "general";
}

export function extractTools(text: string) {
  return TOOL_PATTERNS.filter((item) => item.test.test(text)).map((item) => item.label);
}

export function extractKeywords(title: string, description: string) {
  const blob = `${title} ${description}`;
  const found: string[] = [];
  const lower = fold(blob);
  for (const keyword of BUSINESS_KEYWORDS) {
    if (lower.includes(fold(keyword)) && !found.some((item) => fold(item) === fold(keyword))) {
      found.push(keyword);
    }
  }
  const tokens = fold(blob)
    .split(/[^a-z0-9+]+/)
    .filter((token) => token.length > 3 && !STOP.has(token));
  const counts = new Map<string, number>();
  for (const token of tokens) counts.set(token, (counts.get(token) || 0) + 1);
  const ranked = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .map(([token]) => token);
  for (const token of ranked) {
    if (found.length >= 12) break;
    if (!found.some((item) => fold(item).includes(token) || token.includes(fold(item)))) found.push(token);
  }
  return found.slice(0, 12);
}

export function analyzeJob(job: JobOfferInput): JobAnalysis {
  const title = compact(job.title || "");
  const company = compact(job.company || "");
  const description = compact(job.description || "");
  const blob = `${title} ${company} ${description} ${job.contract || ""}`;
  return {
    title,
    cleanTitle: cleanJobTitle(title) || title,
    company,
    cleanCompany: cleanCompanyName(
      job.location ? company.replace(new RegExp(`\\b${job.location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "ig"), " ") : company,
    ) || cleanCompanyName(company) || company,
    description,
    keywords: extractKeywords(title, description),
    tools: extractTools(blob),
    contractType: extractContractType(job),
    sector: extractSector(title, description),
    location: compact(job.location || ""),
  };
}
