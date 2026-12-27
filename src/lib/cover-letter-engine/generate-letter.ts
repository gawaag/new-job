import { repairResumeIdentity } from "../cv-identity";
import { fullName, joinVisible } from "../resume";
import type { ResumeData, ResumeExperience } from "../types";
import { conjugateBullet } from "./conjugator";
import { analyzeJob, cleanCompanyName } from "./job-analyzer";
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

function compact(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function fold(value: string) {
  return compact(value)
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function firstSentence(value: string, max = 140) {
  const text = compact(value).replace(/^[•\-\u2022]\s*/, "");
  if (!text) return "";
  const sentence = text.split(/(?<=[.!?])\s+/)[0] || text;
  const clipped = sentence.length <= max ? sentence : `${sentence.slice(0, max).replace(/\s+\S*$/, "")}`;
  return clipped.replace(/[.]+$/, "");
}

function asClause(value: string, lang: LetterLang) {
  const text = firstSentence(value);
  if (!text) return "";
  const conjugated = conjugateBullet(text, lang);
  if (conjugated && !/j'ai réalisé ce travail|i handled this work/i.test(conjugated)) {
    if (lang === "fr") {
      if (/^j'/i.test(conjugated)) return `j'${conjugated.slice(2)}`;
      if (/^je /i.test(conjugated)) return conjugated[0].toLowerCase() + conjugated.slice(1);
    }
    if (lang === "en" && /^i /i.test(conjugated)) return conjugated;
  }
  if (lang === "fr") {
    if (/^j'/i.test(text)) return `j'${text.slice(2)}`;
    if (/^je /i.test(text)) return text[0].toLowerCase() + text.slice(1);
    return `j'ai notamment travaillé sur ${text[0].toLowerCase()}${text.slice(1)}`;
  }
  if (/^i /i.test(text)) return text;
  return `I worked on ${text[0].toLowerCase()}${text.slice(1)}`;
}

function joinList(items: string[], lang: LetterLang) {
  const clean = items.map(compact).filter(Boolean);
  if (!clean.length) return "";
  if (clean.length === 1) return clean[0];
  const last = clean[clean.length - 1];
  const head = clean.slice(0, -1).join(", ");
  return lang === "en" ? `${head} and ${last}` : `${head} et ${last}`;
}

function cleanSkill(value: string) {
  const text = compact(value)
    .replace(/\([^)]*$/g, "")
    .replace(/[.,;:]+$/g, "");
  if (!text || text.length < 2 || text.length > 42) return "";
  if (/^(sql|sap|vba|kpi|bi)$/i.test(text)) return text.toUpperCase();
  if (/^power bi$/i.test(text)) return "Power BI";
  if (/^power query$/i.test(text)) return "Power Query";
  if (/^(et|and|de|du|des|la|le|les)$/i.test(text)) return "";
  if (/^\d/.test(text) && !/365/.test(text)) return "";
  if ((text.match(/\(/g) || []).length !== (text.match(/\)/g) || []).length) return "";
  return text;
}

function letterSkills(resume: ResumeData, match: MatchResult) {
  const pool = [
    ...match.skills,
    ...resume.competences.map((item) => item.nom),
    ...resume.certifications,
  ]
    .map(cleanSkill)
    .filter(Boolean);
  const preferred = pool.filter((item) =>
    /excel|sap|power\s*bi|power\s*query|sql|vba|sage|cegid|tableau|python|office|business objects/i.test(item),
  );
  const picked = [...preferred, ...pool].filter(
    (item, index, arr) => arr.findIndex((other) => fold(other) === fold(item)) === index,
  );
  return picked.slice(0, 5);
}

function companyLabel(value: string) {
  return cleanCompanyName(value.split("|")[0] || value) || compact(value.split("|")[0] || value);
}

function experienceLine(item: ResumeExperience | undefined, lang: LetterLang) {
  if (!item) return "";
  const role = compact(item.poste);
  const company = companyLabel(item.entreprise);
  const mission = asClause(item.missions[0] || item.resultats[0] || "", lang);
  if (lang === "en") {
    if (role && company && mission) return `As ${role} at ${company}, ${mission.replace(/^I /i, "I ")}.`;
    if (role && company) return `I worked as ${role} at ${company}.`;
    if (mission) return `I ${mission.replace(/^i /i, "")}.`;
    return "";
  }
  if (role && company && mission) return `En tant que ${role} chez ${company}, ${mission}.`;
  if (role && company) return `J'ai occupé le poste de ${role} chez ${company}.`;
  if (mission) return `${mission[0].toUpperCase()}${mission.slice(1)}.`;
  return "";
}

function pickExperiences(resume: ResumeData, variant: number) {
  const rows = resume.experiences.filter((item) => item.poste || item.entreprise);
  if (rows.length <= 2) return rows;
  const start = variant % Math.max(1, rows.length - 1);
  return [rows[start], rows[start + 1] || rows[0]].filter(Boolean);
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

function accrocheFor(
  resume: ResumeData,
  title: string,
  company: string,
  match: MatchResult,
  lang: LetterLang,
  variant: number,
) {
  const latest = resume.experiences[0];
  const role = compact(latest?.poste || resume.identite.titre_poste);
  const employer = companyLabel(latest?.entreprise || "");
  const years = match.yearsExperience;
  if (lang === "en") {
    const open =
      variant % 2 === 0
        ? `I am applying for the ${title} role${company ? ` at ${company}` : ""}.`
        : `I would like to apply for the ${title} position${company ? ` at ${company}` : ""}.`;
    const current = role && employer ? ` I currently work as ${role} at ${employer}.` : role ? ` I work as ${role}.` : "";
    const tenure = years ? ` This background covers ${years} year${years > 1 ? "s" : ""} of experience.` : "";
    return `${open}${current}${tenure}`.trim();
  }
  const open =
    variant % 2 === 0
      ? `Je vous adresse ma candidature au poste de ${title}${company ? ` chez ${company}` : ""}.`
      : `Je souhaite vous proposer ma candidature pour le poste de ${title}${company ? ` chez ${company}` : ""}.`;
  const current = role && employer ? ` J'occupe actuellement le poste de ${role} chez ${employer}.` : role ? ` Je travaille comme ${role}.` : "";
  const tenure = years
    ? years === 1
      ? " Ce parcours représente 1 an d'expérience."
      : ` Ce parcours représente ${years} ans d'expérience.`
    : "";
  return `${open}${current}${tenure}`.trim();
}

function preuvesFor(resume: ResumeData, lang: LetterLang, variant: number) {
  const lines = pickExperiences(resume, variant)
    .map((item) => experienceLine(item, lang))
    .filter(Boolean);
  if (lines.length) return lines.join(" ");
  return lang === "en"
    ? "My application is based on the experience described in my CV."
    : "Ma candidature s'appuie sur l'expérience décrite dans mon CV.";
}

function outilsFor(resume: ResumeData, match: MatchResult, lang: LetterLang, variant: number) {
  const skills = letterSkills(resume, match);
  const formation = match.formations[variant % Math.max(1, match.formations.length)] || match.formations[0] || "";
  if (lang === "en") {
    const skillText = skills.length ? `For this role, I already work with ${joinList(skills, lang)}.` : "";
    const study = formation ? ` My training includes ${formation}.` : "";
    return `${skillText}${study}`.trim() || "I can rely on the experience described above.";
  }
  const skillText = skills.length ? `Pour ce poste, je m'appuie sur ${joinList(skills, lang)}.` : "";
  const study = formation ? ` Ma formation comprend ${formation}.` : "";
  return `${skillText}${study}`.trim() || "Je peux m'appuyer sur l'expérience décrite plus haut.";
}

function conclusionFor(title: string, company: string, lang: LetterLang, variant: number) {
  if (lang === "en") {
    return variant % 2 === 0
      ? `I remain available for an interview about the ${title} role${company ? ` at ${company}` : ""}.`
      : `Thank you for considering my application. I would be glad to discuss the ${title} role with you.`;
  }
  return variant % 2 === 0
    ? `Je reste disponible pour un entretien au sujet du poste de ${title}${company ? ` chez ${company}` : ""}.`
    : `Je vous remercie de l'attention portée à ma candidature et serais heureuse d'échanger avec vous sur le poste de ${title}.`;
}

export function renderLetterBlock(
  block: LetterBlockId,
  input: GenerateLetterInput,
  variant: number,
  draftBits?: { analysisTitle: string; analysisCompany: string; sector: string; match: MatchResult },
) {
  const resume = repairResumeIdentity(input.resume);
  const lang = input.lang || "fr";
  const analysis = analyzeJob(input.job);
  const match = draftBits?.match || matchResumeToJob(resume, analysis);
  const title = draftBits?.analysisTitle || analysis.cleanTitle;
  const company = draftBits?.analysisCompany || analysis.cleanCompany;
  if (block === "accroche") return accrocheFor(resume, title, company, match, lang, variant);
  if (block === "preuves") return preuvesFor(resume, lang, variant);
  if (block === "outils_valeur") return outilsFor(resume, match, lang, variant);
  return conclusionFor(title, company, lang, variant);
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
  const resume = repairResumeIdentity(input.resume);
  const lang = input.lang || "fr";
  const tone = input.tone || "corporate";
  const analysis = analyzeJob(input.job);
  const match = matchResumeToJob(resume, analysis);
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
  const safeInput = { ...input, resume, lang, tone };
  const blocks = {
    accroche: renderLetterBlock("accroche", safeInput, variants.accroche, bits),
    preuves: renderLetterBlock("preuves", safeInput, variants.preuves, bits),
    outils_valeur: renderLetterBlock("outils_valeur", safeInput, variants.outils_valeur, bits),
    conclusion: renderLetterBlock("conclusion", safeInput, variants.conclusion, bits),
  };
  return {
    header: headerFor(resume),
    greeting: `${subjectFor(analysis.cleanTitle, analysis.cleanCompany, lang)}\n\n${greetingFor(lang)}`,
    blocks,
    signature: signatureFor(resume, lang),
    variants,
    tone,
    lang,
    analysis,
    match,
  };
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

export function isStaleGeneratedLetter(letter: string, resume?: ResumeData | null) {
  const plain = letter.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  if (!plain) return false;
  if (/excel expert/i.test(plain)) return true;
  if (/j'ai réalisé ce travail/i.test(plain) || /i handled this work/i.test(plain)) return true;
  if (/financière\.,\s*365/i.test(plain)) return true;
  const name = resume ? fullName(repairResumeIdentity(resume)) : "";
  if (name && /je vous adresse ma candidature/i.test(plain) && !plain.toLowerCase().includes(name.toLowerCase())) {
    return true;
  }
  return false;
}

export { LETTER_BLOCKS };
