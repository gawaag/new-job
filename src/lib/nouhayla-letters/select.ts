import { cleanCompanyName, cleanJobTitle } from "@/lib/cover-letter-engine";
import type { Job } from "@/lib/types";
import { modelsInFamily, nouhaylaLetterById } from "./library";
import { NOUHAYLA_ENGLISH_LETTER_MODELS, nouhaylaEnglishLetterById } from "./library-en";
import type {
  NouhaylaEnglishLetterModel,
  NouhaylaLetterFamily,
  NouhaylaLetterLang,
  NouhaylaLetterModel,
  OfferLetterVars,
} from "./types";
import { cleanOfferValue } from "./fill";

function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

const FAMILY_RULES: Array<{ family: NouhaylaLetterFamily; test: RegExp }> = [
  { family: "audit_externe", test: /audit externe|auditeur externe|auditrice externe|commissariat|commissaire aux comptes|\bcac\b|statutory audit|external audit/ },
  { family: "audit_interne", test: /audit interne|auditeur interne|auditrice interne|controle interne|controleur interne|controleuse interne|internal audit|internal control/ },
  { family: "controle_financier", test: /controle financier|controleur financier|controleuse financiere|\bfp\s*&\s*a\b|\bfpa\b|financial controller|financial control/ },
  { family: "controle_gestion", test: /controle de gestion|controleur de gestion|controleuse de gestion|management control/ },
  { family: "data_bi", test: /\bdata\b|\bbi\b|power\s*bi|business intelligence|analyste data|data analyst/ },
];

export function detectLetterFamily(title: string, description = ""): NouhaylaLetterFamily {
  const titleFold = fold(title);
  for (const rule of FAMILY_RULES) {
    if (rule.test.test(titleFold)) return rule.family;
  }
  const blob = fold(`${title} ${description}`);
  for (const rule of FAMILY_RULES) {
    if (rule.test.test(blob)) return rule.family;
  }
  return "controle_gestion";
}

export function offerLooksEnglish(job: Pick<Job, "title" | "description">, lang?: NouhaylaLetterLang) {
  if (lang === "en") return true;
  const text = fold(`${job.title} ${job.description || ""}`);
  const english = (text.match(/\b(the|and|with|for|you|will|our|role|experience|looking)\b/g) || []).length;
  const french = (text.match(/\b(le|la|les|des|une|pour|avec|vous|nous|poste|candidat)\b/g) || []).length;
  return english >= 4 && english > french;
}

function englishModelForFamily(family: NouhaylaLetterFamily) {
  if (family === "controle_financier") return 30;
  if (family === "audit_interne") return 45;
  if (family === "audit_externe") return 60;
  if (family === "data_bi") return 70;
  return 0;
}

const FAMILY_KEYWORD_MODELS: Record<NouhaylaLetterFamily, Array<{ test: RegExp; id: number }>> = {
  controle_gestion: [
    { test: /spontane/, id: 15 },
    { test: /cabinet|recrutement/, id: 14 },
    { test: /international|anglais courant/, id: 13 },
    { test: /junior|confirmee/, id: 12 },
    { test: /budget|forecast|reporting/, id: 11 },
    { test: /opex|cost control|frais generaux/, id: 10 },
    { test: /banque|assurance|gestion d actifs|asset management/, id: 9 },
    { test: /\bsi\b|automatisation|systeme d information/, id: 8 },
    { test: /cloture|analytique/, id: 7 },
    { test: /corporate|groupe|siege|multi[- ]entit/, id: 6 },
    { test: /commercial|retail|marge/, id: 5 },
    { test: /business partner|aide a la decision/, id: 4 },
    { test: /projet|transformation/, id: 3 },
    { test: /industriel|industrie|couts? de revient|production/, id: 2 },
  ],
  controle_financier: [
    { test: /spontane/, id: 29 },
    { test: /cabinet|recrutement/, id: 28 },
    { test: /junior|confirmee/, id: 27 },
    { test: /reporting groupe|normes|fiabilisation/, id: 26 },
    { test: /\bpme\b|\beti\b|croissance/, id: 25 },
    { test: /transformation|finance.{0,12}si|\bsi\b/, id: 24 },
    { test: /industriel|industrie|services/, id: 23 },
    { test: /banque|assurance|asset management|gestion d actifs/, id: 22 },
    { test: /business partner|operationnel/, id: 21 },
    { test: /tresorerie|\bbfr\b|cash[- ]?flow/, id: 20 },
    { test: /multi[- ]entit|groupe international|international/, id: 19 },
    { test: /cloture|p&l|compte de resultat/, id: 18 },
    { test: /\bfp\s*&\s*a\b|\bfpa\b|analyste|modelisation/, id: 17 },
  ],
  audit_interne: [],
  audit_externe: [],
  data_bi: [],
};

function keywordModelId(family: NouhaylaLetterFamily, haystack: string) {
  for (const rule of FAMILY_KEYWORD_MODELS[family]) {
    if (rule.test.test(haystack)) return rule.id;
  }
  return 0;
}

export function selectNouhaylaLetterModel(
  job: Pick<Job, "title" | "description">,
  lang?: NouhaylaLetterLang,
): NouhaylaLetterModel {
  const family = detectLetterFamily(job.title || "", job.description || "");
  const english = offerLooksEnglish(job, lang);
  if (english) {
    const englishId = englishModelForFamily(family);
    if (englishId) return nouhaylaLetterById(englishId);
  }
  const pool = modelsInFamily(family, "fr").filter((item) => item.body.trim());
  const titleHaystack = fold(job.title || "");
  const haystack = fold(`${job.title} ${job.description || ""}`);
  const keywordId = keywordModelId(family, titleHaystack) || keywordModelId(family, haystack);
  if (keywordId) {
    const keywordModel = pool.find((item) => item.id === keywordId);
    if (keywordModel) return keywordModel;
  }
  if (pool[0]) return pool[0];
  if (family === "controle_financier") return nouhaylaLetterById(16);
  if (family === "audit_interne") return nouhaylaLetterById(31);
  if (family === "audit_externe") return nouhaylaLetterById(46);
  if (family === "data_bi") return nouhaylaLetterById(61);
  return nouhaylaLetterById(1);
}

const ENGLISH_KEYWORD_MODELS: Record<NouhaylaLetterFamily, Array<{ test: RegExp; id: string }>> = {
  controle_gestion: [
    { test: /speculative|spontaneous|unsolicited/, id: "EN-10" },
    { test: /recruitment|agency|cabinet|headhunt/, id: "EN-09" },
    { test: /opex|cost control|overhead/, id: "EN-08" },
    { test: /finance.{0,12}(it|systems)|automation|power query|information system/, id: "EN-07" },
    { test: /project|transformation/, id: "EN-06" },
    { test: /corporate|group|headquarters|\bhq\b|multi[- ]entit/, id: "EN-05" },
    { test: /commercial|retail|margin|revenue/, id: "EN-04" },
    { test: /business partner|decision support/, id: "EN-03" },
    { test: /industrial|industry|production|costing|unit cost/, id: "EN-02" },
  ],
  controle_financier: [
    { test: /speculative|spontaneous|unsolicited/, id: "EN-20" },
    { test: /recruitment|agency|cabinet|headhunt/, id: "EN-19" },
    { test: /\bsme\b|scale[- ]?up|startup/, id: "EN-18" },
    { test: /transformation|finance.{0,12}(it|systems)|\bsystems\b/, id: "EN-17" },
    { test: /bank|insurance|asset management/, id: "EN-16" },
    { test: /cash[- ]?flow|working capital|treasury/, id: "EN-15" },
    { test: /international|multi[- ]entit/, id: "EN-14" },
    { test: /closing|p&l|profit and loss/, id: "EN-13" },
    { test: /\bfp\s*&\s*a\b|\bfpa\b|analyst|model/, id: "EN-12" },
  ],
  audit_interne: [
    { test: /speculative|spontaneous|unsolicited/, id: "EN-30" },
    { test: /recruitment|agency|cabinet|headhunt/, id: "EN-29" },
    { test: /junior|graduate|first year/, id: "EN-28" },
    { test: /risk|internal control/, id: "EN-27" },
    { test: /international|travel|multi[- ]subsidiar/, id: "EN-26" },
    { test: /operational|business process/, id: "EN-25" },
    { test: /\bit\b|data analytic|sql|power bi/, id: "EN-24" },
    { test: /bank|insurance|financial services/, id: "EN-23" },
    { test: /procedure|compliance|internal control/, id: "EN-22" },
  ],
  audit_externe: [
    { test: /speculative|spontaneous|unsolicited/, id: "EN-40" },
    { test: /recruitment|agency|cabinet|headhunt/, id: "EN-39" },
    { test: /junior|graduate|busy season/, id: "EN-38" },
    { test: /transaction|advisory|\bts\b/, id: "EN-37" },
    { test: /boutique|mid[- ]size|middle market firm/, id: "EN-36" },
    { test: /statutory|commissaire|legal audit|assurance/, id: "EN-35" },
    { test: /\bit\b|data analytic/, id: "EN-34" },
    { test: /industry|industrial|services|middle market/, id: "EN-33" },
    { test: /bank|insurance|asset management|\bfso\b/, id: "EN-32" },
  ],
  data_bi: [
    { test: /startup|scale[- ]?up|short/, id: "EN-50" },
    { test: /speculative|spontaneous|unsolicited/, id: "EN-49" },
    { test: /recruitment|agency|cabinet|headhunt/, id: "EN-48" },
    { test: /junior|confirmed|graduate/, id: "EN-47" },
    { test: /amoa|digital transformation|\bai\b|finance system/, id: "EN-46" },
    { test: /commercial|retail|performance/, id: "EN-45" },
    { test: /bank|insurance|fintech/, id: "EN-44" },
    { test: /reporting|automation|power platform|vba/, id: "EN-43" },
    { test: /business intelligence|\bbi\b|dashboard|kpi/, id: "EN-42" },
  ],
};

function englishDefaultId(family: NouhaylaLetterFamily) {
  if (family === "controle_financier") return "EN-11";
  if (family === "audit_interne") return "EN-21";
  if (family === "audit_externe") return "EN-31";
  if (family === "data_bi") return "EN-41";
  return "EN-01";
}

function englishKeywordId(family: NouhaylaLetterFamily, haystack: string) {
  for (const rule of ENGLISH_KEYWORD_MODELS[family]) {
    if (rule.test.test(haystack)) return rule.id;
  }
  return "";
}

export function selectNouhaylaEnglishLetterModel(
  job: Pick<Job, "title" | "description">,
): NouhaylaEnglishLetterModel {
  const family = detectLetterFamily(job.title || "", job.description || "");
  const titleHaystack = fold(job.title || "");
  const haystack = fold(`${job.title} ${job.description || ""}`);
  const keywordId = englishKeywordId(family, titleHaystack) || englishKeywordId(family, haystack);
  if (keywordId) return nouhaylaEnglishLetterById(keywordId);
  return nouhaylaEnglishLetterById(englishDefaultId(family));
}

export function englishModelsInFamily(family: NouhaylaLetterFamily) {
  return NOUHAYLA_ENGLISH_LETTER_MODELS.filter((item) => item.family === family);
}

function extractSecteur(job: Pick<Job, "title" | "description" | "company">) {
  const text = `${job.title || ""}\n${job.description || ""}`;
  const labeled =
    text.match(/secteur(?:\s+d['’]activit[ée])?\s*[:\-]\s*([^\n.]{3,60})/i) ||
    text.match(/sector\s*[:\-]\s*([^\n.]{3,60})/i);
  if (labeled?.[1]) return cleanOfferValue(labeled[1]);
  return "";
}

export function offerLetterVars(job: Pick<Job, "title" | "company" | "location" | "description">): OfferLetterVars {
  return {
    poste: cleanOfferValue(cleanJobTitle(job.title || "") || job.title || ""),
    entreprise: cleanOfferValue(cleanCompanyName(job.company || "") || job.company || ""),
    ville: cleanOfferValue(job.location || ""),
    secteur: extractSecteur(job),
  };
}
