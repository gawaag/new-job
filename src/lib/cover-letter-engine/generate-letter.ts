import { fullName, joinVisible } from "../resume";
import type { ResumeData } from "../types";
import { inventedFacts, resumeFactCorpus } from "./conjugator";
import { analyzeJob, cleanCompanyName } from "./job-analyzer";
import { fillTemplate, isBannedLetterPhrase, pickVariant, variantsFor } from "./letter-bank";
import { matchResumeToJob } from "./matcher";
import type {
  GenerateLetterInput,
  JobOfferInput,
  LetterBlockId,
  LetterDraft,
  LetterLang,
  MatchResult,
} from "./types";
import { LETTER_BLOCKS } from "./types";

const SECTOR_LABELS: Record<LetterLang, Record<string, string>> = {
  fr: {
    finance: "finance",
    tech: "tech",
    commerce: "commerce",
    rh: "ressources humaines",
    industrie: "industrie",
    sante: "santé",
    public: "secteur public",
    general: "mon métier",
  },
  en: {
    finance: "finance",
    tech: "tech",
    commerce: "sales",
    rh: "human resources",
    industrie: "industry",
    sante: "healthcare",
    public: "the public sector",
    general: "my field",
  },
};

function compact(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function firstPerson(sentence: string, lang: LetterLang) {
  const text = compact(sentence).replace(/[.]+$/, "");
  if (!text) return "";
  if (lang === "fr") {
    if (/^j'/i.test(text)) return `j'${text.slice(2)}`;
    if (/^je /i.test(text)) return text[0].toLowerCase() + text.slice(1);
    return text[0].toLowerCase() + text.slice(1);
  }
  if (/^i /i.test(text)) return `I${text.slice(1)}`;
  return text;
}

function joinSkills(skills: string[], lang: LetterLang) {
  if (!skills.length) return "";
  if (skills.length === 1) return skills[0];
  const last = skills[skills.length - 1];
  const head = skills.slice(0, -1).join(", ");
  return lang === "en" ? `${head} and ${last}` : `${head} et ${last}`;
}

function letterVars(
  resume: ResumeData,
  job: JobOfferInput,
  match: MatchResult,
  lang: LetterLang,
  analysisTitle: string,
  analysisCompany: string,
  sector: string,
) {
  const missions = match.missions;
  const first = missions[0];
  const second = missions[1] || missions[0];
  const third = missions[2];
  const missionText = (index: number) => {
    const item = missions[index];
    if (!item) return "";
    return firstPerson(lang === "en" ? item.conjugatedEn : item.conjugatedFr, lang);
  };
  return {
    title: analysisTitle,
    company: analysisCompany || (lang === "en" ? "your company" : "votre entreprise"),
    sectorLabel: SECTOR_LABELS[lang][sector] || SECTOR_LABELS[lang].general,
    name: fullName(resume),
    role1: first?.poste || match.latestTitle,
    company1: cleanCompanyName(first?.entreprise || match.latestCompany) || first?.entreprise || match.latestCompany,
    mission1: missionText(0),
    role2: second?.poste || first?.poste || match.latestTitle,
    company2: cleanCompanyName(second?.entreprise || first?.entreprise || match.latestCompany) || second?.entreprise || "",
    mission2: missionText(1) || missionText(0),
    mission3: third ? missionText(2) : "",
    skills: joinSkills(match.skills, lang),
    formation: match.formations[0] || "",
    atouts: joinSkills(match.atouts, lang),
    years: match.yearsExperience ? String(match.yearsExperience) : "",
    contract: job.contract || "",
  };
}

function fallbackBlock(block: LetterBlockId, vars: Record<string, string>, lang: LetterLang) {
  if (block === "accroche") {
    return lang === "en"
      ? `I am applying for the ${vars.title} role at ${vars.company}.`
      : `Je candidate au poste de ${vars.title} chez ${vars.company}.`;
  }
  if (block === "preuves") {
    if (vars.mission1 && vars.company2 && vars.company2 !== vars.company1) {
      return lang === "en"
        ? `At ${vars.company1}, ${vars.mission1}. At ${vars.company2}, ${vars.mission2}.`
        : `Chez ${vars.company1}, ${vars.mission1}. Chez ${vars.company2}, ${vars.mission2}.`;
    }
    if (vars.mission1) {
      return lang === "en"
        ? `At ${vars.company1}, ${vars.mission1}.${vars.mission2 && vars.mission2 !== vars.mission1 ? ` ${vars.mission2}.` : ""}`
        : `Chez ${vars.company1}, ${vars.mission1}.${vars.mission2 && vars.mission2 !== vars.mission1 ? ` ${vars.mission2}.` : ""}`;
    }
    return lang === "en"
      ? `My background is that of ${vars.role1 || "the roles listed in my experience"}.`
      : `Mon parcours est celui de ${vars.role1 || "des postes déjà occupés"}.`;
  }
  if (block === "outils_valeur") {
    if (vars.skills) {
      return lang === "en" ? `I already work with ${vars.skills}.` : `Je travaille déjà avec ${vars.skills}.`;
    }
    if (vars.formation) {
      return lang === "en" ? `My training includes ${vars.formation}.` : `Ma formation comprend ${vars.formation}.`;
    }
    if (vars.atouts) {
      return lang === "en" ? `I also bring ${vars.atouts}.` : `J'apporte aussi ${vars.atouts}.`;
    }
    return lang === "en" ? "I can rely on the experience described above." : "Je peux m'appuyer sur l'expérience décrite plus haut.";
  }
  return lang === "en"
    ? `I remain available for an interview about the ${vars.title} role.`
    : `Je reste disponible pour un entretien au sujet du poste de ${vars.title}.`;
}

function yearsSentence(match: MatchResult, lang: LetterLang) {
  if (!match.yearsExperience) return "";
  if (lang === "en") {
    return match.yearsExperience === 1
      ? " This background covers about 1 year of experience."
      : ` This background covers ${match.yearsExperience} years of experience.`;
  }
  return match.yearsExperience === 1
    ? " Ce parcours représente 1 an d'expérience."
    : ` Ce parcours représente ${match.yearsExperience} ans d'expérience.`;
}

function allowedFactSource(resume: ResumeData, job: JobOfferInput, match: MatchResult) {
  return [
    resumeFactCorpus(resume),
    job.title,
    job.company,
    job.description,
    job.contract || "",
    job.location || "",
    match.yearsExperience ? String(match.yearsExperience) : "",
    "1",
  ].join(" \n ");
}

function sanitizeBlock(text: string, fallback: string, allowed: string) {
  let next = compact(text);
  if (!next || isBannedLetterPhrase(next)) next = fallback;
  if (inventedFacts(next, allowed).length) next = fallback;
  if (isBannedLetterPhrase(next) || inventedFacts(next, allowed).length) {
    next = fallback.replace(/\d+(?:[.,]\d+)?/g, (num) => (allowed.includes(num) ? num : "")).replace(/\s+/g, " ").trim();
  }
  return next;
}

export function renderLetterBlock(
  block: LetterBlockId,
  input: GenerateLetterInput,
  variant: number,
  draftBits?: { analysisTitle: string; analysisCompany: string; sector: string; match: MatchResult },
) {
  const lang = input.lang || "fr";
  const tone = input.tone || "corporate";
  const analysis = analyzeJob(input.job);
  const match = draftBits?.match || matchResumeToJob(input.resume, analysis);
  const vars = letterVars(
    input.resume,
    input.job,
    match,
    lang,
    draftBits?.analysisTitle || analysis.cleanTitle,
    draftBits?.analysisCompany || analysis.cleanCompany,
    draftBits?.sector || analysis.sector,
  );
  const templates = variantsFor(block, tone, lang);
  let chosen = "";
  for (let offset = 0; offset < templates.length; offset += 1) {
    const template = pickVariant(block, tone, lang, variant + offset);
    const needsSecond = /\{company2\}|\{mission2\}|\{role2\}/.test(template);
    if (needsSecond && match.missions.length < 2 && !vars.mission2) continue;
    if (/\{skills\}/.test(template) && !vars.skills) continue;
    if (/\{mission1\}/.test(template) && !vars.mission1) continue;
    chosen = fillTemplate(template, vars);
    if (chosen && !/\b(chez|at)\s*$/i.test(chosen)) break;
  }
  const fallback = fallbackBlock(block, vars, lang);
  let text = chosen || fallback;
  if (block === "accroche" && vars.years && variant % 3 === 0) {
    text = `${text}${yearsSentence(match, lang)}`;
  }
  if (block === "preuves" && vars.mission3 && variant % 2 === 1) {
    text = `${text} ${lang === "en" ? "I also" : "J'ai aussi"} ${vars.mission3}.`.replace(/\.\./g, ".");
  }
  if (block === "outils_valeur" && vars.formation && !text.includes(vars.formation) && variant % 4 === 1) {
    text = `${text} ${lang === "en" ? `My training includes ${vars.formation}.` : `Ma formation comprend ${vars.formation}.`}`;
  }
  return sanitizeBlock(text, fallback, allowedFactSource(input.resume, input.job, match));
}

function headerFor(resume: ResumeData) {
  const city = joinVisible([resume.contact.code_postal, resume.contact.ville], " ");
  return [fullName(resume), city, resume.contact.telephone, resume.contact.email].filter(Boolean).join("\n");
}

function subjectFor(title: string, company: string, lang: LetterLang) {
  if (lang === "en") return `Subject: Application for the position of ${title}${company ? ` at ${company}` : ""}`;
  return `Objet : Candidature au poste de ${title}${company ? ` chez ${company}` : ""}`;
}

function greetingFor(lang: LetterLang) {
  return lang === "en" ? "Dear Hiring Manager," : "Madame, Monsieur,";
}

function signatureFor(resume: ResumeData, lang: LetterLang) {
  const close =
    lang === "en"
      ? "Yours sincerely,"
      : "Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.";
  return `${close}\n\n${fullName(resume)}`;
}

export function assembleLetter(draft: LetterDraft) {
  return [
    draft.header,
    "",
    draft.greeting,
    "",
    draft.blocks.accroche,
    "",
    draft.blocks.preuves,
    "",
    draft.blocks.outils_valeur,
    "",
    draft.blocks.conclusion,
    "",
    draft.signature,
  ]
    .filter((line, index, arr) => !(line === "" && arr[index - 1] === ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function generateCoverLetter(input: GenerateLetterInput): LetterDraft {
  const lang = input.lang || "fr";
  const tone = input.tone || "corporate";
  const analysis = analyzeJob(input.job);
  const match = matchResumeToJob(input.resume, analysis);
  const variants = {
    accroche: input.variants?.accroche ?? 0,
    preuves: input.variants?.preuves ?? 0,
    outils_valeur: input.variants?.outils_valeur ?? 0,
    conclusion: input.variants?.conclusion ?? 0,
  };
  const bits = {
    analysisTitle: analysis.cleanTitle,
    analysisCompany: analysis.cleanCompany,
    sector: analysis.sector,
    match,
  };
  const blocks = {
    accroche: renderLetterBlock("accroche", { ...input, lang, tone }, variants.accroche, bits),
    preuves: renderLetterBlock("preuves", { ...input, lang, tone }, variants.preuves, bits),
    outils_valeur: renderLetterBlock("outils_valeur", { ...input, lang, tone }, variants.outils_valeur, bits),
    conclusion: renderLetterBlock("conclusion", { ...input, lang, tone }, variants.conclusion, bits),
  };
  const draft: LetterDraft = {
    header: headerFor(input.resume),
    greeting: `${subjectFor(analysis.cleanTitle, analysis.cleanCompany, lang)}\n\n${greetingFor(lang)}`,
    blocks,
    signature: signatureFor(input.resume, lang),
    variants,
    tone,
    lang,
    analysis,
    match,
  };
  return draft;
}

export function regenerateLetterBlock(draft: LetterDraft, input: GenerateLetterInput, block: LetterBlockId) {
  const nextVariant = (draft.variants[block] || 0) + 1;
  const nextInput = { ...input, tone: draft.tone, lang: draft.lang, variants: { ...draft.variants, [block]: nextVariant } };
  const text = renderLetterBlock(block, nextInput, nextVariant, {
    analysisTitle: draft.analysis.cleanTitle,
    analysisCompany: draft.analysis.cleanCompany,
    sector: draft.analysis.sector,
    match: draft.match,
  });
  return {
    ...draft,
    variants: { ...draft.variants, [block]: nextVariant },
    blocks: { ...draft.blocks, [block]: text },
  };
}

export function letterFromDraft(draft: LetterDraft) {
  return assembleLetter(draft);
}

export function letterTargetsOffer(letter: string, job: JobOfferInput) {
  const text = letter.toLowerCase();
  const analysis = analyzeJob(job);
  if (analysis.cleanTitle && !text.includes(analysis.cleanTitle.toLowerCase()) && !text.includes(analysis.title.toLowerCase())) {
    return false;
  }
  if (analysis.cleanCompany && !text.includes(analysis.cleanCompany.toLowerCase()) && job.company && !text.includes(job.company.toLowerCase())) {
    return false;
  }
  return true;
}

export { LETTER_BLOCKS };
