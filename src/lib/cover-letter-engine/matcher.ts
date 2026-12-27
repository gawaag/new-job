import { cleanCompanyName as cleanCvCompany } from "../skills/cv-cleaner";
import type { ResumeData, ResumeExperience } from "../types";
import { conjugateBullet, conjugateBulletSentence } from "./conjugator";
import { cleanCompanyName } from "./job-analyzer";
import type { JobAnalysis, MatchResult, MatchedMission } from "./types";

function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function tokens(value: string) {
  return fold(value)
    .split(/[^a-z0-9+]+/)
    .filter((token) => token.length > 2);
}

function monthIndex(mois: string, annee: string, fallbackMonth: number) {
  const year = Number(annee);
  if (!year) return null;
  const month = Number(mois) || fallbackMonth;
  return year * 12 + Math.min(12, Math.max(1, month));
}

function experienceRange(item: ResumeExperience, now = new Date()) {
  const start = monthIndex(item.date_debut_mois, item.date_debut_annee, 1);
  if (!start) return null;
  const end = item.en_cours
    ? now.getFullYear() * 12 + (now.getMonth() + 1)
    : monthIndex(item.date_fin_mois, item.date_fin_annee, 12);
  if (!end || end < start) return { start, end: start };
  return { start, end };
}

export function yearsOfExperience(resume: ResumeData, now = new Date()) {
  const ranges = resume.experiences
    .map((item) => experienceRange(item, now))
    .filter((item): item is { start: number; end: number } => Boolean(item))
    .sort((a, b) => a.start - b.start);
  if (!ranges.length) return null;
  const merged: Array<{ start: number; end: number }> = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (!last || range.start > last.end + 1) merged.push({ ...range });
    else last.end = Math.max(last.end, range.end);
  }
  const months = merged.reduce((sum, range) => sum + (range.end - range.start + 1), 0);
  if (months < 12) return months >= 6 ? 1 : null;
  return Math.floor(months / 12);
}

function scoreText(text: string, analysis: JobAnalysis) {
  const hay = fold(text);
  const needles = [...analysis.keywords, ...analysis.tools, analysis.cleanTitle, analysis.sector].filter(Boolean);
  let score = 0;
  for (const needle of needles) {
    const folded = fold(needle);
    if (!folded) continue;
    if (hay.includes(folded)) score += folded.length > 6 ? 4 : 2;
    else {
      const overlap = tokens(needle).filter((token) => hay.includes(token)).length;
      score += overlap;
    }
  }
  return score;
}

function uniqueKey(value: string) {
  return fold(value).replace(/[^a-z0-9]+/g, " ").trim();
}

export function matchResumeToJob(resume: ResumeData, analysis: JobAnalysis): MatchResult {
  const ranked: MatchedMission[] = [];
  resume.experiences.forEach((experience, experienceIndex) => {
    const bullets = [...experience.missions, ...experience.resultats].filter(Boolean);
    for (const bullet of bullets) {
      ranked.push({
        text: bullet,
        conjugatedFr: conjugateBullet(bullet, "fr", resume),
        conjugatedEn: conjugateBullet(bullet, "en", resume),
        poste: experience.poste,
        entreprise: cleanCvCompany(experience.entreprise) || cleanCompanyName(experience.entreprise) || experience.entreprise,
        experienceIndex,
        score: scoreText(`${bullet} ${experience.poste} ${experience.secteur} ${experience.entreprise}`, analysis),
      });
    }
  });
  ranked.sort((a, b) => b.score - a.score || a.experienceIndex - b.experienceIndex);

  const picked: MatchedMission[] = [];
  const seen = new Set<string>();
  const usedExperiences = new Set<number>();

  const take = (mission: MatchedMission) => {
    const key = uniqueKey(mission.text);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    usedExperiences.add(mission.experienceIndex);
    picked.push(mission);
    return true;
  };

  for (const mission of ranked) {
    if (picked.length >= 3) break;
    if (picked.length >= 1 && usedExperiences.size < 2 && resume.experiences.filter((item) => item.missions.length).length >= 2) {
      if (usedExperiences.has(mission.experienceIndex) && ranked.some((item) => !usedExperiences.has(item.experienceIndex) && !seen.has(uniqueKey(item.text)))) {
        continue;
      }
    }
    take(mission);
  }
  if (picked.length < 2) {
    for (const mission of ranked) {
      if (picked.length >= 2) break;
      take(mission);
    }
  }

  const skillPool = [
    ...resume.competences.map((item) => item.nom),
    ...resume.langues.map((item) => item.langue),
    ...resume.certifications,
  ].filter(Boolean);
  const jobBlob = fold(`${analysis.cleanTitle} ${analysis.description} ${analysis.tools.join(" ")} ${analysis.keywords.join(" ")}`);
  const matchedSkills = skillPool
    .map((skill) => ({ skill, score: scoreText(skill, analysis) + (jobBlob.includes(fold(skill)) ? 5 : 0) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.skill);
  const skills = [...new Set(matchedSkills)].slice(0, 5);
  if (skills.length < 3) {
    for (const skill of skillPool) {
      if (skills.length >= 3) break;
      if (!skills.includes(skill)) skills.push(skill);
    }
  }

  const formations = resume.formations
    .map((item) => [item.diplome, item.etablissement].filter(Boolean).join(", "))
    .filter(Boolean)
    .slice(0, 2);
  const atouts = resume.atouts.filter(Boolean).slice(0, 3);
  const latest = resume.experiences[0];

  return {
    missions: picked.slice(0, 3),
    skills: skills.slice(0, 5),
    formations,
    atouts,
    yearsExperience: yearsOfExperience(resume),
    latestTitle: latest?.poste || resume.identite.titre_poste,
    latestCompany: latest ? cleanCvCompany(latest.entreprise) || cleanCompanyName(latest.entreprise) || latest.entreprise : "",
  };
}

export function missionSentence(mission: MatchedMission, lang: "fr" | "en") {
  return conjugateBulletSentence(mission.text, lang);
}
