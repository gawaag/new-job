import { looksLikePersonName, resolvePersonName, splitPersonName } from "./cv-identity";
import { defaultLayout, normalizeLayout } from "./cv-layout";
import type { CvData, StructuredCv } from "./types";

function splitName(name: string) {
  return splitPersonName(name);
}

export function emptyCv(): CvData {
  return {
    name: "",
    prenom: "",
    nom: "",
    professional_title: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    photo: null,
    summary: "",
    skills: [],
    languages: [],
    strengths: [],
    interests: [],
    certifications: [],
    education: [],
    experience: [],
    raw_text: "",
    layout: defaultLayout(),
  };
}

export function normalizeCv(input: Partial<CvData> | null | undefined): CvData {
  const base = emptyCv();
  const raw = input || {};
  const blocked = [...(Array.isArray(raw.skills) ? raw.skills.map(String) : []), ...(Array.isArray(raw.certifications) ? raw.certifications.map(String) : [])];
  const incomingName = String(raw.name || `${raw.prenom || ""} ${raw.nom || ""}`).trim();
  const resolvedName = resolvePersonName({
    current: incomingName,
    email: String(raw.email || ""),
    rawText: String(raw.raw_text || ""),
    blocked,
  });
  const name = resolvedName || (looksLikePersonName(incomingName, blocked) ? incomingName : "");
  const split = splitName(name);
  const prenom = split.prenom || String(raw.prenom || "");
  const nom = split.nom || String(raw.nom || "");
  return {
    ...base,
    ...raw,
    name: name || `${prenom} ${nom}`.trim(),
    prenom,
    nom,
    professional_title: String(raw.professional_title || ""),
    email: String(raw.email || ""),
    phone: String(raw.phone || ""),
    location: String(raw.location || ""),
    linkedin: String(raw.linkedin || ""),
    photo: raw.photo || null,
    summary: String(raw.summary || ""),
    skills: Array.isArray(raw.skills) ? raw.skills.map(String) : [],
    languages: Array.isArray(raw.languages) ? raw.languages.map(String) : [],
    strengths: Array.isArray(raw.strengths) ? raw.strengths.map(String) : [],
    interests: Array.isArray(raw.interests) ? raw.interests.map(String) : [],
    certifications: Array.isArray(raw.certifications) ? raw.certifications.map(String) : [],
    education: Array.isArray(raw.education)
      ? raw.education.map((item) => ({
          degree: String(item?.degree || ""),
          institution: String(item?.institution || ""),
          location: String(item?.location || ""),
          year: String(item?.year || ""),
        }))
      : [],
    experience: Array.isArray(raw.experience)
      ? raw.experience.map((item) => ({
          job_title: String(item?.job_title || ""),
          company: String(item?.company || ""),
          location: String(item?.location || ""),
          start_date: String(item?.start_date || ""),
          end_date: String(item?.end_date || ""),
          bullets: Array.isArray(item?.bullets) ? item.bullets.map(String) : [],
        }))
      : [],
    raw_text: String(raw.raw_text || ""),
    layout: normalizeLayout(raw.layout),
  };
}

export function toStructuredCv(cv: CvData): StructuredCv {
  const data = normalizeCv(cv);
  return {
    photo: data.photo,
    nom: data.nom,
    prenom: data.prenom,
    titre: data.professional_title,
    contact: {
      telephone: data.phone,
      email: data.email,
      ville: data.location,
      linkedin: data.linkedin,
    },
    profil: data.summary,
    experiences: data.experience.map((item) => ({
      poste: item.job_title,
      entreprise: item.company,
      ville: item.location,
      date_debut: item.start_date,
      date_fin: item.end_date,
      missions: item.bullets,
    })),
    formations: data.education.map((item) => ({
      diplome: item.degree,
      etablissement: item.institution,
      ville: item.location,
      annee: item.year,
    })),
    competences: data.skills,
    certifications: data.certifications,
    langues: data.languages,
    atouts: data.strengths,
    centres_interet: data.interests,
  };
}

export function fromStructuredCv(structured: StructuredCv, previous?: Partial<CvData>): CvData {
  return normalizeCv({
    ...previous,
    photo: structured.photo,
    nom: structured.nom,
    prenom: structured.prenom,
    name: `${structured.prenom} ${structured.nom}`.trim(),
    professional_title: structured.titre,
    phone: structured.contact?.telephone || "",
    email: structured.contact?.email || "",
    location: structured.contact?.ville || "",
    linkedin: structured.contact?.linkedin || "",
    summary: structured.profil,
    experience: (structured.experiences || []).map((item) => ({
      job_title: item.poste,
      company: item.entreprise,
      location: item.ville,
      start_date: item.date_debut,
      end_date: item.date_fin,
      bullets: item.missions || [],
    })),
    education: (structured.formations || []).map((item) => ({
      degree: item.diplome,
      institution: item.etablissement,
      location: item.ville,
      year: item.annee,
    })),
    skills: structured.competences || [],
    certifications: structured.certifications || [],
    languages: structured.langues || [],
    strengths: structured.atouts || [],
    interests: structured.centres_interet || [],
    raw_text: previous?.raw_text || "",
    layout: previous?.layout,
  });
}
