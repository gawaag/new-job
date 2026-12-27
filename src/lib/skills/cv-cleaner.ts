import { cvDataToResume, normalizeResume } from "../resume";
import type { CvData, ResumeData } from "../types";

export type CvAlert = {
  field: string;
  message: string;
};

const KEEP_UPPER = new Set([
  "GIP",
  "SAP",
  "IAE",
  "SKEMA",
  "SFL",
  "IDF",
  "ADS",
  "BI",
  "RH",
  "PDG",
  "CEO",
  "CTO",
  "USA",
  "UK",
  "R&D",
  "KPI",
]);

const PLACE_WORDS =
  /guyancourt|sainte[- ]florine|mesnil[- ]amelot|mensil[- ]amelot|pas[- ]du[- ]lac|créteil|creteil|bagneux|paris|toulon/i;

function compact(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function hasEmail(value: string) {
  return /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(value);
}

function hasPhone(value: string) {
  return /(?:\+33|0)\s*[1-9](?:[\s.-]*\d{2}){4}/.test(value);
}

function titleCaseWord(word: string) {
  const bare = word.replace(/[^A-Za-zÀ-ÿ0-9&+]/g, "");
  if (!bare) return word;
  if (KEEP_UPPER.has(bare.toUpperCase())) return word.replace(bare, bare.toUpperCase());
  if (/^\d/.test(bare)) return word;
  return word.replace(bare, bare[0].toUpperCase() + bare.slice(1).toLowerCase());
}

export function cleanCompanyName(value: string) {
  let text = compact(value);
  if (!text) return "";
  text = text.replace(/\s*\/\s*/g, " / ");
  const parts = text.split(" / ").map((part) => compact(part));
  const kept = parts.filter((part, index) => {
    if (index === 0) return true;
    if (PLACE_WORDS.test(part) && part.length < 36) return false;
    if (/^(idf|france)$/i.test(part)) return false;
    return true;
  });
  text = kept.join(" / ");
  text = text
    .replace(/\s*\/\s*PAS(?:\s*-?\s*DU-LAC.*)?$/i, "")
    .replace(/\s+PAS-DU-LAC.*$/i, "")
    .replace(/\s+LE\s+ME[NS]SIL[- ]AMELOT$/i, "")
    .replace(/\s+GUYANCOURT$/i, "")
    .replace(/\s+CR[EÉ]TEIL$/i, "");
  text = compact(text.replace(/\s+\/\s+$/g, ""));
  const letters = text.replace(/[^A-Za-zÀ-ÿ]/g, "");
  const upperRatio = letters ? letters.replace(/[^A-ZÀ-Ÿ]/g, "").length / letters.length : 0;
  if (text.length > 42 || upperRatio >= 0.72) {
    text = text
      .split(/(\s+|\/|-)/)
      .map((token, index) => {
        if (/^[\s/-]+$/.test(token)) return token;
        if (index > 0 && /^(et|de|du|des|en|la|le|les|au|aux)$/i.test(token)) return token.toLowerCase();
        return titleCaseWord(token);
      })
      .join("");
    text = text.replace(/\(([^)]+)\)/g, (_, inner: string) => `(${inner.toLowerCase()})`);
  }
  if (text.length > 90) text = compact(text.slice(0, 90));
  return text;
}

function uniqueMissions(missions: string[]) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const mission of missions) {
    const text = compact(mission);
    if (!text) continue;
    const key = text
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(text);
  }
  return out;
}

function skillLooksClean(value: string) {
  return (
    value.length > 1 &&
    value.length <= 72 &&
    !PLACE_WORDS.test(value) &&
    !hasEmail(value) &&
    !hasPhone(value) &&
    !/\d{5}/.test(value)
  );
}

export function validateResume(resume: ResumeData): CvAlert[] {
  const alerts: CvAlert[] = [];
  const title = resume.identite.titre_poste;
  if (hasEmail(title) || hasPhone(title)) {
    alerts.push({ field: "titre_poste", message: "Le titre du poste contient un e-mail ou un téléphone." });
  }
  if (title.length > 120) {
    alerts.push({ field: "titre_poste", message: "Le titre du poste dépasse 120 caractères. Vérifiez la lecture." });
  }
  resume.experiences.forEach((item, index) => {
    const label = `expérience ${index + 1}`;
    if (hasEmail(item.poste) || hasPhone(item.poste)) {
      alerts.push({ field: `poste-${index}`, message: `Le poste de l’${label} contient un e-mail ou un téléphone.` });
    }
    if (hasEmail(item.entreprise) || hasPhone(item.entreprise)) {
      alerts.push({ field: `entreprise-${index}`, message: `L’entreprise de l’${label} contient un e-mail ou un téléphone.` });
    }
    if (item.poste.length > 120) {
      alerts.push({ field: `poste-${index}`, message: `Le poste de l’${label} dépasse 120 caractères.` });
    }
    if (item.entreprise.length > 120) {
      alerts.push({ field: `entreprise-${index}`, message: `L’entreprise de l’${label} dépasse 120 caractères.` });
    }
  });
  if (!resume.identite.prenom && !resume.identite.nom) {
    alerts.push({ field: "identite", message: "Le nom n’a pas été lu. Complétez-le avant d’enregistrer." });
  }
  return alerts;
}

export function cleanResume(input: ResumeData): { resume: ResumeData; alerts: CvAlert[] } {
  const resume = normalizeResume(input);
  resume.identite.titre_poste = compact(resume.identite.titre_poste);
  resume.competences = resume.competences.filter((item) => skillLooksClean(item.nom));
  resume.experiences = resume.experiences.map((item) => ({
    ...item,
    poste: compact(item.poste),
    entreprise: cleanCompanyName(item.entreprise),
    missions: uniqueMissions(item.missions),
  }));
  resume.formations = resume.formations.map((item) => ({
    ...item,
    etablissement: cleanCompanyName(item.etablissement) || item.etablissement,
  }));
  return { resume, alerts: validateResume(resume) };
}

export function cleanCvData(cv: CvData): CvData {
  const cleaned = cleanResume(cvDataToResume(cv));
  return {
    ...cv,
    professional_title: cleaned.resume.identite.titre_poste,
    skills: cleaned.resume.competences.map((item) => item.nom),
    education: cv.education.map((item, index) => ({
      ...item,
      institution: cleaned.resume.formations[index]?.etablissement || item.institution,
    })),
    experience: cv.experience.map((item, index) => ({
      ...item,
      job_title: cleaned.resume.experiences[index]?.poste || item.job_title,
      company: cleaned.resume.experiences[index]?.entreprise || item.company,
      bullets: cleaned.resume.experiences[index]?.missions || item.bullets,
    })),
  };
}
