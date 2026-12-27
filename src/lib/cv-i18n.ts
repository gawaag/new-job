import { glossaryLookup, translateContractType } from "./translator/glossary";
import { normalizeResume } from "./resume";
import type { CvLang, ResumeData } from "./types";

export const CV_LABELS = {
  fr: {
    profile: "Profil",
    experiences: "Expériences",
    formations: "Formations",
    competences: "Compétences",
    langues: "Langues",
    certifications: "Certifications",
    atouts: "Atouts",
    interests: "Centres d'intérêt",
    projets: "Projets",
    references: "Références",
    present: "Présent",
    yearsOld: "ans",
    candidate: "Candidat",
  },
  en: {
    profile: "Profile",
    experiences: "Experience",
    formations: "Education",
    competences: "Skills",
    langues: "Languages",
    certifications: "Certifications",
    atouts: "Strengths",
    interests: "Interests",
    projets: "Projects",
    references: "References",
    present: "Present",
    yearsOld: "years old",
    candidate: "Candidate",
  },
} as const;

const CONTRACTS: Record<string, string> = {
  cdi: "Permanent",
  cdd: "Fixed-term",
  stage: "Internship",
  alternance: "Work-study",
  freelance: "Freelance",
  intérim: "Temporary",
  interim: "Temporary",
};

const LANGUAGE_NAMES: Record<string, string> = {
  français: "French",
  francais: "French",
  anglais: "English",
  espagnol: "Spanish",
  allemand: "German",
  italien: "Italian",
  arabe: "Arabic",
};

const LANGUAGE_LEVELS: Record<string, string> = {
  "langue maternelle": "Native",
  maternelle: "Native",
  "niveau avancé": "Advanced",
  avancé: "Advanced",
  avance: "Advanced",
  courant: "Fluent",
  professionnel: "Professional",
  bilingue: "Bilingual",
  notions: "Basic",
  intermédiaire: "Intermediate",
  intermediaire: "Intermediate",
};

const JOB_TITLES: Record<string, string> = {
  "contrôleur de gestion opérationnel": "Operational management controller",
  "controleur de gestion operationnel": "Operational management controller",
  "contrôleur financier": "Financial controller",
  "controleur financier": "Financial controller",
  "business management controller": "Business Management Controller",
};

function translateKnown(value: string, table: Record<string, string>) {
  const key = value.trim().toLowerCase();
  return table[key] || value;
}

export function labelsFor(lang: CvLang) {
  return CV_LABELS[lang];
}

export function translateContract(value: string, lang: CvLang) {
  if (!value) return value;
  return translateContractType(value, lang) || CONTRACTS[value.trim().toLowerCase()] || value;
}

export function translateResume(dataInput: ResumeData, lang: CvLang): ResumeData {
  const data = normalizeResume(dataInput);
  if (lang !== "en") return data;
  return {
    ...data,
    identite: {
      ...data.identite,
      titre_poste: glossaryLookup(data.identite.titre_poste, "en") || translateKnown(data.identite.titre_poste, JOB_TITLES),
    },
    experiences: data.experiences.map((item) => ({
      ...item,
      poste: glossaryLookup(item.poste, "en") || translateKnown(item.poste, JOB_TITLES),
      type_contrat: translateContract(item.type_contrat, lang),
    })),
    langues: data.langues.map((item) => ({
      langue: translateKnown(item.langue, LANGUAGE_NAMES),
      niveau: translateKnown(item.niveau, LANGUAGE_LEVELS),
    })),
    theme: { ...data.theme, lang },
  };
}

export function translateLetter(letter: string, lang: CvLang) {
  void lang;
  return letter;
}
