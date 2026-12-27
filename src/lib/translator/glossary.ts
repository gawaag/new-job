export type TranslateLang = "fr" | "en";

type Pair = readonly [fr: string, en: string];

function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/['’]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function addPairs(table: Map<string, string>, pairs: Pair[], direction: "fr-en" | "en-fr") {
  for (const [fr, en] of pairs) {
    if (direction === "fr-en") {
      table.set(fold(fr), en);
      table.set(fold(fr.replace(/œ/g, "oe")), en);
    } else {
      table.set(fold(en), fr);
    }
  }
}

const SECTION_PAIRS: Pair[] = [
  ["Profil", "Profile"],
  ["Expériences", "Experience"],
  ["Expérience", "Experience"],
  ["Expériences professionnelles", "Work experience"],
  ["Formations", "Education"],
  ["Formation", "Education"],
  ["Compétences", "Skills"],
  ["Langues", "Languages"],
  ["Certifications", "Certifications"],
  ["Atouts", "Strengths"],
  ["Centres d'intérêt", "Interests"],
  ["Centres d’intérêt", "Interests"],
  ["Projets", "Projects"],
  ["Références", "References"],
  ["Contact", "Contact"],
  ["Identité", "Identity"],
];

const MONTH_PAIRS: Pair[] = [
  ["janvier", "January"],
  ["janv.", "Jan"],
  ["janv", "Jan"],
  ["février", "February"],
  ["fevrier", "February"],
  ["févr.", "Feb"],
  ["fevr.", "Feb"],
  ["mars", "March"],
  ["avril", "April"],
  ["avr.", "Apr"],
  ["mai", "May"],
  ["juin", "June"],
  ["juillet", "July"],
  ["juil.", "Jul"],
  ["août", "August"],
  ["aout", "August"],
  ["septembre", "September"],
  ["sept.", "Sep"],
  ["octobre", "October"],
  ["oct.", "Oct"],
  ["novembre", "November"],
  ["nov.", "Nov"],
  ["décembre", "December"],
  ["decembre", "December"],
  ["déc.", "Dec"],
  ["dec.", "Dec"],
  ["Présent", "Present"],
  ["présent", "Present"],
  ["Aujourd'hui", "Present"],
  ["Aujourd’hui", "Present"],
  ["En cours", "Present"],
  ["Actuellement", "Present"],
];

const CONTRACT_PAIRS: Pair[] = [
  ["CDI", "Permanent contract"],
  ["CDD", "Fixed-term contract"],
  ["Alternance", "Work-study"],
  ["Stage", "Internship"],
  ["Intérim", "Temporary"],
  ["Interim", "Temporary"],
  ["Freelance", "Freelance"],
  ["Indépendant", "Freelance"],
  ["Apprentissage", "Apprenticeship"],
  ["Contrat de professionnalisation", "Professional training contract"],
];

const LANGUAGE_PAIRS: Pair[] = [
  ["Français", "French"],
  ["Anglais", "English"],
  ["Espagnol", "Spanish"],
  ["Allemand", "German"],
  ["Italien", "Italian"],
  ["Arabe", "Arabic"],
  ["Portugais", "Portuguese"],
  ["Chinois", "Chinese"],
  ["Russe", "Russian"],
  ["Néerlandais", "Dutch"],
];

const LEVEL_PAIRS: Pair[] = [
  ["Langue maternelle", "Native"],
  ["Maternelle", "Native"],
  ["Bilingue", "Bilingual"],
  ["Courant", "Fluent"],
  ["Niveau avancé", "Advanced"],
  ["Avancé", "Advanced"],
  ["Professionnel", "Professional"],
  ["Intermédiaire", "Intermediate"],
  ["Notions", "Basic"],
  ["Débutant", "Beginner"],
  ["Scolaire", "Elementary"],
  ["Opérationnel", "Working proficiency"],
  ["A1", "A1"],
  ["A2", "A2"],
  ["B1", "B1"],
  ["B2", "B2"],
  ["C1", "C1"],
  ["C2", "C2"],
];

const JOB_TITLE_PAIRS: Pair[] = [
  ["Contrôleur de gestion", "Management controller"],
  ["Contrôleur de gestion opérationnel", "Operational management controller"],
  ["Contrôleur de gestion social", "HR management controller"],
  ["Contrôleur de gestion industriel", "Industrial management controller"],
  ["Contrôleur financier", "Financial controller"],
  ["Assistant contrôle de gestion", "Assistant management controller"],
  ["Analyste contrôle de gestion", "Management control analyst"],
  ["Analyste financier", "Financial analyst"],
  ["Analyste crédit", "Credit analyst"],
  ["Comptable", "Accountant"],
  ["Comptable unique", "Sole accountant"],
  ["Comptable fournisseurs", "Accounts payable accountant"],
  ["Comptable clients", "Accounts receivable accountant"],
  ["Chef comptable", "Chief accountant"],
  ["Expert-comptable", "Chartered accountant"],
  ["Commissaire aux comptes", "Statutory auditor"],
  ["Auditeur", "Auditor"],
  ["Auditeur interne", "Internal auditor"],
  ["Auditeur financier", "Financial auditor"],
  ["Trésorier", "Treasurer"],
  ["Responsable trésorerie", "Treasury manager"],
  ["Directeur financier", "Chief financial officer"],
  ["DAF", "CFO"],
  ["RAF", "Finance and administration manager"],
  ["Responsable administratif et financier", "Finance and administration manager"],
  ["Chargé de consolidation", "Consolidation officer"],
  ["Gestionnaire de paie", "Payroll officer"],
  ["Fiscaliste", "Tax specialist"],
  ["Credit manager", "Credit manager"],
  ["Développeur", "Developer"],
  ["Développeur web", "Web developer"],
  ["Développeur full stack", "Full-stack developer"],
  ["Développeur frontend", "Frontend developer"],
  ["Développeur backend", "Backend developer"],
  ["Ingénieur logiciel", "Software engineer"],
  ["Data analyst", "Data analyst"],
  ["Data scientist", "Data scientist"],
  ["Chef de projet IT", "IT project manager"],
  ["Administrateur systèmes", "Systems administrator"],
  ["DevOps", "DevOps engineer"],
  ["Product owner", "Product owner"],
  ["Scrum master", "Scrum master"],
  ["Commercial", "Sales representative"],
  ["Chargé d'affaires", "Account executive"],
  ["Chargé d’affaires", "Account executive"],
  ["Business developer", "Business developer"],
  ["Account manager", "Account manager"],
  ["Responsable commercial", "Sales manager"],
  ["Directeur commercial", "Sales director"],
  ["Ingénieur commercial", "Sales engineer"],
  ["Téléconseiller", "Customer advisor"],
  ["Responsable logistique", "Logistics manager"],
  ["Supply chain manager", "Supply chain manager"],
  ["Gestionnaire de stocks", "Inventory controller"],
  ["Acheteur", "Buyer"],
  ["Responsable achats", "Purchasing manager"],
  ["Coordinateur logistique", "Logistics coordinator"],
  ["Magasinier", "Warehouse operator"],
  ["Chargé de recrutement", "Recruiter"],
  ["Responsable RH", "HR manager"],
  ["HRBP", "HR business partner"],
  ["Gestionnaire RH", "HR officer"],
  ["Responsable formation", "Training manager"],
  ["Assistant RH", "HR assistant"],
  ["Directeur des ressources humaines", "HR director"],
];

const CATEGORY_PAIRS: Pair[] = [
  ["Outil", "Tool"],
  ["Technique", "Technical"],
  ["Langue", "Language"],
  ["Métier", "Professional"],
];

const ALL_PAIRS: Pair[] = [
  ...SECTION_PAIRS,
  ...MONTH_PAIRS,
  ...CONTRACT_PAIRS,
  ...LANGUAGE_PAIRS,
  ...LEVEL_PAIRS,
  ...JOB_TITLE_PAIRS,
  ...CATEGORY_PAIRS,
];

const FR_TO_EN = new Map<string, string>();
const EN_TO_FR = new Map<string, string>();
addPairs(FR_TO_EN, ALL_PAIRS, "fr-en");
addPairs(EN_TO_FR, ALL_PAIRS, "en-fr");
EN_TO_FR.set("present", "Présent");
EN_TO_FR.set("permanent contract", "CDI");
EN_TO_FR.set("fixed-term contract", "CDD");

export const GLOSSARY_FR_EN: Record<string, string> = Object.fromEntries(FR_TO_EN);
export const GLOSSARY_EN_FR: Record<string, string> = Object.fromEntries(EN_TO_FR);

export const DO_NOT_TRANSLATE = [
  "SAP",
  "SAP 770",
  "SAP PS",
  "Power BI",
  "Power Query",
  "Anaplan",
  "Cegid",
  "Excel",
  "Microsoft Excel",
  "Python",
  "SQL",
  "VBA",
  "Tableau",
  "Oracle",
  "Sage",
  "ERP",
  "PowerPoint",
  "Microsoft PowerPoint",
  "Word",
  "Microsoft Word",
  "Microsoft Office",
  "Pack Office",
  "Salesforce",
  "Jira",
  "LinkedIn",
  "GitHub",
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Node",
  "AWS",
  "Azure",
  "Docker",
  "Kubernetes",
  "HTML",
  "CSS",
  "IFRS",
  "PCG",
  "GAAP",
  "KPI",
  "ETL",
  "API",
  "JSON",
  "XML",
  "CSV",
  "PDF",
  "ChatGPT",
  "Looker",
  "Snowflake",
  "BigQuery",
  "HFM",
  "Hyperion",
  "Tagetik",
  "Workday",
  "SuccessFactors",
  "ADP",
  "Silae",
  "Cegid Quadra",
  "QuickBooks",
  "Xero",
  "Google Sheets",
  "Google Analytics",
  "SharePoint",
  "Teams",
  "Slack",
  "Notion",
  "Figma",
  "Photoshop",
  "AutoCAD",
  "MATLAB",
  "R",
  "SPSS",
  "SAS",
  "Stata",
  "Alteryx",
  "UiPath",
  "SAP BW",
  "SAP FI",
  "SAP CO",
  "SAP MM",
  "SAP SD",
  "S/4HANA",
  "S4 HANA",
] as const;

const KEEP_LOOKUP = [...DO_NOT_TRANSLATE].sort((a, b) => b.length - a.length);

const URL_RE = /\bhttps?:\/\/[^\s)]+/gi;
const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const NUMBER_RE = /(?:\b\d{1,3}(?:[ \u00a0]\d{3})+(?:[.,]\d+)?|\b\d+(?:[.,]\d+)?)(?:\s?%|\s?€|\s?\$)?/g;
const PHONE_RE = /(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?){3,6}\d{2,4}/g;

export type ProtectedText = {
  text: string;
  tokens: string[];
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function looksLikeCompany(value: string) {
  const text = value.trim();
  if (text.length < 2 || text.length > 60) return false;
  if (/@|https?:/i.test(text)) return false;
  if (/^[A-Z0-9][A-Z0-9 .,&'’/-]{1,}$/.test(text) && /[A-Z]/.test(text)) return true;
  const words = text.split(/\s+/);
  if (words.length >= 2 && words.every((word) => /^[A-ZÀ-Ÿ]/.test(word))) return true;
  return false;
}

export function glossaryLookup(value: string, targetLang: TranslateLang): string | null {
  const key = fold(value);
  if (!key) return null;
  const table = targetLang === "en" ? FR_TO_EN : EN_TO_FR;
  return table.get(key) || null;
}

export function translateContractType(value: string, targetLang: TranslateLang) {
  return glossaryLookup(value, targetLang) || value;
}

export function protectTerms(input: string, extraKeep: string[] = []): ProtectedText {
  const tokens: string[] = [];
  let text = input;

  const stash = (match: string) => {
    const index = tokens.length;
    tokens.push(match);
    return `__KEEP_${index}__`;
  };

  text = text.replace(URL_RE, stash);
  text = text.replace(EMAIL_RE, stash);
  text = text.replace(PHONE_RE, (match) => (match.replace(/\D/g, "").length >= 8 ? stash(match) : match));

  const extras = extraKeep
    .map((item) => item.trim())
    .filter((item) => item.length >= 2)
    .sort((a, b) => b.length - a.length);

  for (const term of [...extras, ...KEEP_LOOKUP]) {
    const pattern = new RegExp(`(?<![\\w])${escapeRegExp(term)}(?![\\w])`, "gi");
    text = text.replace(pattern, (match) => stash(match));
  }

  text = text.replace(NUMBER_RE, (match, offset: number, source: string) => {
    const around = source.slice(Math.max(0, offset - 8), offset + match.length + 8);
    if (/__KEEP_\d+__/.test(around)) return match;
    return stash(match);
  });

  text = text.replace(/\b[A-Z]{2,}(?:[ /-][A-Z0-9]{2,})*\b/g, (match) => {
    if (/^KEEP_\d+$/.test(match) || match.startsWith("__KEEP_")) return match;
    if (glossaryLookup(match, "en") || glossaryLookup(match, "fr")) return match;
    return stash(match);
  });

  return { text, tokens };
}

export function restoreTerms(input: string, tokens: string[]) {
  let text = input;
  tokens.forEach((token, index) => {
    const patterns = [
      new RegExp(`__KEEP_${index}__`, "gi"),
      new RegExp(`__\\s*KEEP\\s*_?\\s*${index}\\s*__`, "gi"),
      new RegExp(`\\bKEEP[_\\s-]*${index}\\b`, "gi"),
    ];
    for (const pattern of patterns) text = text.replace(pattern, token);
  });
  return text;
}

export function collectKeepTerms(values: Array<string | undefined | null>) {
  const terms = new Set<string>();
  for (const value of values) {
    const text = (value || "").trim();
    if (!text) continue;
    terms.add(text);
    if (looksLikeCompany(text)) terms.add(text);
    for (const part of text.split(/[/|,–-]/)) {
      const piece = part.trim();
      if (piece.length >= 3) terms.add(piece);
    }
  }
  return [...terms];
}

export function applyExactGlossary(value: string, targetLang: TranslateLang) {
  const exact = glossaryLookup(value, targetLang);
  if (exact) return exact;
  return value;
}
