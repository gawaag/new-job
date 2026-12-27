import type { Job, ResumeData } from "../types";

export type LetterTone = "corporate" | "direct" | "dynamique" | "junior";
export type LetterLang = "fr" | "en";
export type LetterBlockId = "accroche" | "preuves" | "outils_valeur" | "conclusion";

export const LETTER_TONES: LetterTone[] = ["corporate", "direct", "dynamique", "junior"];
export const LETTER_BLOCKS: LetterBlockId[] = ["accroche", "preuves", "outils_valeur", "conclusion"];

export const TONE_LABELS_FR: Record<LetterTone, string> = {
  corporate: "Sobre",
  direct: "Direct",
  dynamique: "Dynamique",
  junior: "Junior",
};

export const BLOCK_LABELS_FR: Record<LetterBlockId, string> = {
  accroche: "Accroche",
  preuves: "Preuves",
  outils_valeur: "Outils et valeur",
  conclusion: "Conclusion",
};

export type JobOfferInput = Pick<Job, "title" | "company" | "description"> &
  Partial<Pick<Job, "contract" | "location" | "id" | "source" | "url">>;

export type JobAnalysis = {
  title: string;
  cleanTitle: string;
  company: string;
  cleanCompany: string;
  description: string;
  keywords: string[];
  tools: string[];
  contractType: string;
  sector: string;
  location: string;
};

export type MatchedMission = {
  text: string;
  conjugatedFr: string;
  conjugatedEn: string;
  poste: string;
  entreprise: string;
  experienceIndex: number;
  score: number;
};

export type MatchResult = {
  missions: MatchedMission[];
  skills: string[];
  formations: string[];
  atouts: string[];
  yearsExperience: number | null;
  latestTitle: string;
  latestCompany: string;
};

export type LetterDraft = {
  header: string;
  greeting: string;
  blocks: Record<LetterBlockId, string>;
  signature: string;
  variants: Record<LetterBlockId, number>;
  tone: LetterTone;
  lang: LetterLang;
  analysis: JobAnalysis;
  match: MatchResult;
};

export type GenerateLetterInput = {
  resume: ResumeData;
  job: JobOfferInput;
  tone?: LetterTone;
  lang?: LetterLang;
  variants?: Partial<Record<LetterBlockId, number>>;
};
