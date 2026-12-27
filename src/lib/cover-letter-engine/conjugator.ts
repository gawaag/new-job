import type { ResumeData } from "../types";
import type { LetterLang } from "./types";

const FR_STARTS: Array<{ test: RegExp; build: (text: string) => string }> = [
  {
    test: /^suivi\b/i,
    build: (text) => {
      const rest = text.replace(/^suivi\s*/i, "");
      if (/^(détaillé|detaille)\b/i.test(rest)) {
        return `j'ai assuré le suivi ${rest}`;
      }
      return `j'ai assuré le suivi ${rest}`.replace(/\s+/g, " ");
    },
  },
  {
    test: /^mise en place\b/i,
    build: (text) => {
      if (/^mise en place et amélioration/i.test(text) || /^mise en place et amelioration/i.test(text)) {
        const object = objectAfterDe(text.replace(/^mise en place et am[ée]lioration(?: continue)?\s*/i, "mise en place "));
        return `j'ai mis en place et amélioré ${object || text.replace(/^mise en place et am[ée]lioration(?: continue)?\s*/i, "")}`;
      }
      const object = objectAfterDe(text);
      return `j'ai mis en place ${object || text.replace(/^mise en place\s*/i, "")}`;
    },
  },
  {
    test: /^gestion\b/i,
    build: (text) => {
      if (/^gestion et administration\b/i.test(text)) {
        return `j'ai géré et administré ${objectAfterDe(text)}`;
      }
      return `j'ai géré ${objectAfterDe(text) || text.replace(/^gestion\s*/i, "")}`;
    },
  },
  {
    test: /^(?:élaboration|elaboration)\b/i,
    build: (text) => `j'ai élaboré ${objectAfterDe(text) || text.replace(/^(?:élaboration|elaboration)\s*/i, "")}`,
  },
  {
    test: /^participation\b/i,
    build: (text) => {
      const match = text.match(/^participation(?:\s+\w+)?\s+(à|a|aux|au)\s+(.+)$/i);
      if (!match) return `j'ai participé à ${text.replace(/^participation\s*/i, "")}`;
      const prep = match[1].toLowerCase() === "a" ? "à" : match[1].toLowerCase();
      return `j'ai participé ${prep} ${match[2]}`;
    },
  },
  {
    test: /^analyse\b/i,
    build: (text) => {
      if (/^analyse et suivi\b/i.test(text)) {
        const prep = text.match(/\b(de|du|des|d')\s+.+$/i)?.[0] || text.replace(/^analyse et suivi\s*/i, "");
        return `j'ai mené l'analyse et le suivi ${prep}`;
      }
      const prep = text.match(/\b(de|du|des|d')\s+.+$/i)?.[0] || text.replace(/^analyse\s*/i, "");
      return `j'ai mené l'analyse ${prep}`;
    },
  },
  { test: /^(?:garantie|garantir)\b/i, build: (text) => `j'ai garanti ${objectAfterDe(text) || text.replace(/^(?:garantie|garantir)\s*/i, "")}` },
  {
    test: /^animation\b/i,
    build: (text) => {
      if (/^animation et pr[ée]paration\b/i.test(text)) {
        return `j'ai animé et préparé ${objectAfterDe(text)}`;
      }
      return `j'ai animé ${objectAfterDe(text) || text.replace(/^animation\s*/i, "")}`;
    },
  },
  { test: /^(?:réalisation|realisation)\b/i, build: (text) => `j'ai réalisé ${objectAfterDe(text) || text.replace(/^(?:réalisation|realisation)\s*/i, "")}` },
  { test: /^(?:contrôle|controle)\b/i, build: (text) => `j'ai contrôlé ${objectAfterDe(text) || text.replace(/^(?:contrôle|controle)(?:\s+et\s+suivi)?\s*/i, "")}` },
];

const EN_STARTS: Array<{ test: RegExp; verb: string; strip: RegExp }> = [
  { test: /^suivi\b/i, verb: "I monitored", strip: /^suivi(?:\s+détaillé|\s+detaille)?\s*/i },
  { test: /^mise en place\b/i, verb: "I set up", strip: /^mise en place(?:\s+et\s+am[ée]lioration(?:\s+continue)?)?\s*/i },
  { test: /^gestion\b/i, verb: "I managed", strip: /^gestion(?:\s+et\s+administration)?\s*/i },
  { test: /^(?:élaboration|elaboration)\b/i, verb: "I prepared", strip: /^(?:élaboration|elaboration)\s*/i },
  { test: /^participation\b/i, verb: "I took part in", strip: /^participation(?:\s+\w+)?\s*/i },
  { test: /^analyse\b/i, verb: "I analysed", strip: /^analyse(?:\s+et\s+suivi)?\s*/i },
  { test: /^(?:garantie|garantir)\b/i, verb: "I secured", strip: /^(?:garantie|garantir)\s*/i },
  { test: /^animation\b/i, verb: "I led", strip: /^animation(?:\s+et\s+pr[ée]paration)?\s*/i },
  { test: /^(?:réalisation|realisation)\b/i, verb: "I delivered", strip: /^(?:réalisation|realisation)\s*/i },
  { test: /^(?:contrôle|controle)\b/i, verb: "I checked", strip: /^(?:contrôle|controle)(?:\s+et\s+suivi)?\s*/i },
];

const ALLOWED_HELPERS =
  /^(j|je|ai|assure|suivi|mis|place|gere|geree|elabore|participe|mene|analyse|garanti|anime|realise|controle|ameliore|administre|le|la|les|l|de|du|des|et|a|au|aux|ce|travail|i|monitored|set|up|managed|prepared|took|part|in|analysed|secured|led|delivered|checked|handled|this|work)$/;

function compact(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function stripPeriod(value: string) {
  return compact(value).replace(/[.]+$/, "");
}

function objectAfterDe(original: string) {
  const match = original.match(/\b(du|des|de la|de l'|de|d')\s+(.+)$/i);
  if (!match) return "";
  const article = match[1].toLowerCase();
  const rest = match[2];
  if (article === "du") return `le ${rest}`;
  if (article === "des") return `les ${rest}`;
  if (article === "de la") return `la ${rest}`;
  if (article === "de l'" || article === "d'") return `l'${rest}`;
  return rest;
}

function sentenceCase(value: string) {
  const text = compact(value);
  if (!text) return "";
  return text[0].toUpperCase() + text.slice(1);
}

function lowerFirst(value: string) {
  const text = compact(value);
  if (!text) return "";
  if (/^j'/i.test(text)) return `j'${text.slice(2)}`;
  return text[0].toLowerCase() + text.slice(1);
}

export function resumeFactCorpus(resume: ResumeData) {
  return [
    resume.identite.prenom,
    resume.identite.nom,
    resume.identite.titre_poste,
    resume.identite.accroche,
    resume.contact.ville,
    resume.raw_text,
    ...resume.experiences.flatMap((item) => [
      item.poste,
      item.entreprise,
      item.secteur,
      item.type_contrat,
      item.ville,
      item.date_debut_mois,
      item.date_debut_annee,
      item.date_fin_mois,
      item.date_fin_annee,
      ...item.missions,
      ...item.resultats,
    ]),
    ...resume.formations.flatMap((item) => [
      item.diplome,
      item.etablissement,
      item.ville,
      item.date_debut_annee,
      item.date_fin_annee,
      item.mention_ou_details,
    ]),
    ...resume.competences.flatMap((item) => [item.nom, item.categorie, item.niveau]),
    ...resume.langues.flatMap((item) => [item.langue, item.niveau]),
    ...resume.certifications,
    ...resume.atouts,
    ...resume.centres_interet,
    ...resume.projets.flatMap((item) => [item.nom, item.description]),
    ...resume.blocs_custom.flatMap((item) => [item.titre, item.contenu]),
  ]
    .filter(Boolean)
    .join(" \n ");
}

function tokensOf(value: string) {
  return compact(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .split(/[^a-z0-9+€%]+/)
    .filter((token) => token.length > 1);
}

export function inventedFacts(output: string, source: string) {
  const sourceFold = source.toLowerCase();
  const invented: string[] = [];
  const numbers = output.match(/\d+(?:[.,]\d+)?(?:\s?(?:%|k€|m€|€))?/gi) || [];
  for (const number of numbers) {
    const bare = number.replace(/\s+/g, "");
    if (!sourceFold.replace(/\s+/g, "").includes(bare.toLowerCase()) && !sourceFold.includes(number.toLowerCase())) {
      invented.push(number);
    }
  }
  return invented;
}

function guardAgainstInvention(conjugated: string, original: string, resume?: ResumeData) {
  const allowed = `${original} ${resume ? resumeFactCorpus(resume) : ""}`;
  if (inventedFacts(conjugated, allowed).length) return stripPeriod(original);
  const originalTokens = new Set(tokensOf(original));
  const extra = tokensOf(conjugated).filter((token) => {
    if (originalTokens.has(token)) return false;
    if (ALLOWED_HELPERS.test(token)) return false;
    return !tokensOf(allowed).includes(token);
  });
  if (extra.length) return stripPeriod(original);
  return conjugated;
}

function conjugateFrench(bullet: string) {
  const text = stripPeriod(bullet);
  if (!text) return "";
  if (/^(j'|je )/i.test(text)) return lowerFirst(text);
  for (const rule of FR_STARTS) {
    if (rule.test.test(text)) return lowerFirst(rule.build(text));
  }
  return `j'ai réalisé ce travail : ${text}`;
}

function conjugateEnglish(bullet: string) {
  const text = stripPeriod(bullet);
  if (!text) return "";
  if (/^i /i.test(text)) return text;
  for (const rule of EN_STARTS) {
    if (rule.test.test(text)) {
      const rest = text.replace(rule.strip, "").replace(/^(de|du|des|de la|de l'|d'|à|a|aux|au)\s+/i, "");
      return `${rule.verb} ${rest || text}`.replace(/\s+/g, " ").trim();
    }
  }
  return `I handled this work: ${text}`;
}

export function conjugateBullet(bullet: string, lang: LetterLang = "fr", resume?: ResumeData) {
  const original = stripPeriod(bullet);
  if (!original) return "";
  const conjugated = lang === "en" ? conjugateEnglish(original) : conjugateFrench(original);
  return guardAgainstInvention(conjugated, original, resume);
}

export function conjugateBulletSentence(bullet: string, lang: LetterLang = "fr", resume?: ResumeData) {
  const conjugated = conjugateBullet(bullet, lang, resume);
  if (!conjugated) return "";
  const text = lang === "fr" ? sentenceCase(conjugated.replace(/^j'/, "J'")) : sentenceCase(conjugated);
  return /[.!?]$/.test(text) ? text : `${text}.`;
}
