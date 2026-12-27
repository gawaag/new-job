import { structureOffer } from "../job-structure";
import { tokens } from "../match";
import { normalize } from "../cv-parse";
import type { Job, ResumeData } from "../types";

export type AtsKeyword = {
  label: string;
  present: boolean;
};

export type AtsReport = {
  score: number;
  keywords: AtsKeyword[];
  present: string[];
  missing: string[];
  actionVerbRatio: number;
  actionVerbLabel: string;
  onePage: boolean;
  onePageLabel: string;
};

const ACTION_VERBS =
  /^(j['’]ai\s+)?(élaboré|elabore|suivi|analysé|analyse|géré|gere|réalisé|realise|piloté|pilote|contrôlé|controle|préparé|prepare|organisé|organise|développé|developpe|mis en place|animé|anime|coordonné|coordonne|amélioré|ameliore|conçu|concu|négocié|negocie|accompagné|accompagne|formé|forme|rédigé|redige|fiabilisé|fiabilise)/i;

function resumeBlob(resume: ResumeData) {
  return normalize(
    [
      resume.identite.titre_poste,
      resume.identite.accroche,
      resume.competences.map((item) => item.nom).join(" "),
      resume.experiences.map((item) => `${item.poste} ${item.entreprise} ${item.missions.join(" ")} ${item.resultats.join(" ")}`).join(" "),
      resume.formations.map((item) => `${item.diplome} ${item.etablissement}`).join(" "),
      resume.langues.map((item) => item.langue).join(" "),
      resume.certifications.join(" "),
      resume.atouts.join(" "),
    ].join(" "),
  );
}

function offerKeywords(job: Job) {
  const offer = structureOffer(job);
  const labels = new Set<string>();
  for (const tool of offer.tools) {
    if (tool && tool !== "Non précisé") labels.add(tool);
  }
  for (const token of tokens(`${job.title} ${job.description}`)) {
    if (token.length >= 5) labels.add(token);
  }
  return [...labels].slice(0, 24);
}

function estimateOnePage(resume: ResumeData) {
  const missions = resume.experiences.reduce((sum, item) => sum + item.missions.filter(Boolean).length, 0);
  const bulk =
    resume.experiences.length * 4 +
    missions +
    resume.formations.length * 2 +
    resume.competences.length +
    (resume.identite.accroche ? 3 : 0);
  const density = resume.theme.fontSize <= 10 && resume.theme.spacing <= 1.4 ? 1.15 : 1;
  return bulk / density <= 42;
}

export function analyzeAts(resume: ResumeData, job: Job, measuredOnePage?: boolean): AtsReport {
  const blob = resumeBlob(resume);
  const keywords = offerKeywords(job).map((label) => ({
    label,
    present: blob.includes(normalize(label)),
  }));
  const present = keywords.filter((item) => item.present).map((item) => item.label);
  const missing = keywords.filter((item) => !item.present).map((item) => item.label);
  const bullets = resume.experiences.flatMap((item) => item.missions).filter(Boolean);
  const actionHits = bullets.filter((item) => ACTION_VERBS.test(item.trim())).length;
  const actionVerbRatio = bullets.length ? actionHits / bullets.length : 0;
  const onePage = measuredOnePage ?? estimateOnePage(resume);
  const coverage = keywords.length ? present.length / keywords.length : 0.5;
  let score = Math.round(coverage * 55 + actionVerbRatio * 20 + (onePage ? 15 : 4));
  if (resume.contact.email || resume.contact.telephone) score += 5;
  if (resume.experiences.length) score += 5;
  score = Math.max(0, Math.min(100, score));
  return {
    score,
    keywords,
    present,
    missing,
    actionVerbRatio,
    actionVerbLabel: `${Math.round(actionVerbRatio * 100)} % des missions commencent par un verbe d'action`,
    onePage,
    onePageLabel: onePage ? "Le CV tient sur une page A4." : "Le CV dépasse probablement une page A4.",
  };
}

export function confirmAddSkill(resume: ResumeData, skill: string): ResumeData {
  const nom = skill.trim();
  if (!nom) return resume;
  if (resume.competences.some((item) => normalize(item.nom) === normalize(nom))) return resume;
  return {
    ...resume,
    competences: [...resume.competences, { nom, categorie: "technique", niveau: "" }],
  };
}
