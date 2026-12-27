import { resolveTemplateId } from "./cv-catalog";
import { repairResumeIdentity } from "./cv-identity";
import { normalizeCv } from "./cv-schema";
import type {
  CvData,
  ResumeCompetence,
  ResumeData,
  ResumeExperience,
  ResumeFormation,
  ResumeLangue,
  ResumeTheme,
  BlockStyle,
} from "./types";

const MONTHS: Array<{ num: string; short: string; keys: string[] }> = [
  { num: "01", short: "Janv.", keys: ["01", "1", "janv", "janvier"] },
  { num: "02", short: "Févr.", keys: ["02", "2", "fevr", "févr", "fev", "fév", "fevrier", "février"] },
  { num: "03", short: "Mars", keys: ["03", "3", "mars"] },
  { num: "04", short: "Avr.", keys: ["04", "4", "avr", "avril"] },
  { num: "05", short: "Mai", keys: ["05", "5", "mai"] },
  { num: "06", short: "Juin", keys: ["06", "6", "juin"] },
  { num: "07", short: "Juil.", keys: ["07", "7", "juil", "juillet"] },
  { num: "08", short: "Août", keys: ["08", "8", "aout", "août"] },
  { num: "09", short: "Sept.", keys: ["09", "9", "sept", "septembre"] },
  { num: "10", short: "Oct.", keys: ["10", "oct", "octobre"] },
  { num: "11", short: "Nov.", keys: ["11", "nov", "novembre"] },
  { num: "12", short: "Déc.", keys: ["12", "dec", "déc", "decembre", "décembre"] },
];

export const DEFAULT_BLOCKS: ResumeTheme["blockOrder"] = [
  "identite",
  "contact",
  "accroche",
  "experiences",
  "formations",
  "competences",
  "langues",
  "certifications",
  "atouts",
  "centres_interet",
  "projets",
  "references",
  "blocs_custom",
];

export function defaultTheme(color = "#1e3a5f"): ResumeTheme {
  return {
    template: "maxime-navy",
    color,
    fontSize: 10.5,
    spacing: 1.4,
    blockGap: 8,
    hiddenBlocks: [],
    blockOrder: [...DEFAULT_BLOCKS],
    blockStyles: {},
    photoScale: 1,
    photoX: 50,
    photoY: 50,
    photoSize: 86,
    photoShape: "circle",
    photoVisible: true,
    photoAlign: "center",
    photoFit: "cover",
    photoGap: 14,
    lang: "fr",
  };
}

export function defaultBlockStyle(): BlockStyle {
  return { marginTop: 0, marginBottom: 8, padding: 0, align: "left", valign: "top", fontSize: 0, lineHeight: 1.4 };
}

export function blockStyleFor(theme: ResumeTheme, id: ResumeTheme["blockOrder"][number]): BlockStyle {
  return { ...defaultBlockStyle(), marginBottom: theme.blockGap, ...(theme.blockStyles[id] || {}) };
}

export function moveBlockOrder(order: ResumeTheme["blockOrder"], fromId: ResumeTheme["blockOrder"][number], toId: ResumeTheme["blockOrder"][number]) {
  const next = [...order];
  const from = next.indexOf(fromId);
  const to = next.indexOf(toId);
  if (from < 0 || to < 0 || from === to) return order;
  next.splice(from, 1);
  next.splice(to, 0, fromId);
  return next;
}

export function shiftBlockOrder(order: ResumeTheme["blockOrder"], id: ResumeTheme["blockOrder"][number], dir: -1 | 1) {
  return shiftVisibleOrder(order, id, dir, order);
}

export function shiftVisibleOrder(
  order: ResumeTheme["blockOrder"],
  id: ResumeTheme["blockOrder"][number],
  dir: -1 | 1,
  visible: ResumeTheme["blockOrder"],
) {
  const sequence = order.filter((item) => visible.includes(item));
  const index = sequence.indexOf(id);
  const target = index + dir;
  if (index < 0 || target < 0 || target >= sequence.length) return order;
  [sequence[index], sequence[target]] = [sequence[target], sequence[index]];
  let cursor = 0;
  return order.map((item) => (visible.includes(item) ? sequence[cursor++] : item));
}

export function emptyResume(): ResumeData {
  return {
    identite: {
      prenom: "",
      nom: "",
      titre_poste: "",
      photo_url: "",
      age: "",
      date_naissance: "",
      permis: "",
      nationalite: "",
      accroche: "",
    },
    contact: {
      telephone: "",
      email: "",
      adresse: "",
      code_postal: "",
      ville: "",
      pays: "",
      linkedin: "",
      portfolio: "",
      github: "",
    },
    experiences: [],
    formations: [],
    competences: [],
    langues: [],
    certifications: [],
    atouts: [],
    centres_interet: [],
    projets: [],
    references: [],
    blocs_custom: [],
    theme: defaultTheme(),
    raw_text: "",
  };
}

function str(value: unknown) {
  return value == null ? "" : String(value).trim();
}

function list(value: unknown) {
  return Array.isArray(value) ? value.map((item) => str(item)).filter(Boolean) : [];
}

export function normalizeTheme(input?: Partial<ResumeTheme> | null): ResumeTheme {
  const base = defaultTheme();
  if (!input) return base;
  const order = (input.blockOrder || []).filter((id) => DEFAULT_BLOCKS.includes(id));
  for (const id of DEFAULT_BLOCKS) if (!order.includes(id)) order.push(id);
  return {
    template: resolveTemplateId(str(input.template) || base.template),
    color: str(input.color) || base.color,
    fontSize: Math.min(14, Math.max(8.5, Number(input.fontSize) || base.fontSize)),
    spacing: Math.min(1.8, Math.max(1.35, Number(input.spacing) || base.spacing)),
    blockGap: Math.min(28, Math.max(0, Number(input.blockGap ?? base.blockGap))),
    hiddenBlocks: (input.hiddenBlocks || []).filter((id) => DEFAULT_BLOCKS.includes(id)),
    blockOrder: order,
    blockStyles: normalizeBlockStyles(input.blockStyles),
    photoScale: Math.min(2.2, Math.max(0.6, Number(input.photoScale) || 1)),
    photoX: clampPercent(input.photoX, 50),
    photoY: clampPercent(input.photoY, 50),
    photoSize: Math.min(140, Math.max(48, Number(input.photoSize) || base.photoSize)),
    photoShape: input.photoShape === "square" || input.photoShape === "rounded" ? input.photoShape : "circle",
    photoVisible: input.photoVisible !== false,
    photoAlign: input.photoAlign === "left" || input.photoAlign === "right" ? input.photoAlign : "center",
    photoFit: input.photoFit === "contain" ? "contain" : "cover",
    photoGap: Math.min(48, Math.max(0, Number(input.photoGap ?? base.photoGap))),
    lang: input.lang === "en" ? "en" : "fr",
  };
}

function clampPercent(value: unknown, fallback: number) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(100, Math.max(0, numeric));
}

function normalizeBlockStyles(input?: ResumeTheme["blockStyles"]) {
  const out: ResumeTheme["blockStyles"] = {};
  if (!input) return out;
  for (const id of DEFAULT_BLOCKS) {
    const row = input[id];
    if (!row) continue;
    out[id] = {
      marginTop: Math.min(36, Math.max(0, Number(row.marginTop) || 0)),
      marginBottom: Math.min(36, Math.max(0, Number(row.marginBottom ?? 8))),
      padding: Math.min(20, Math.max(0, Number(row.padding) || 0)),
      align: row.align === "center" || row.align === "right" ? row.align : "left",
      valign: row.valign === "middle" || row.valign === "bottom" ? row.valign : "top",
      fontSize: Math.min(16, Math.max(0, Number(row.fontSize) || 0)),
      lineHeight: Math.min(1.8, Math.max(1.35, Number(row.lineHeight) || 1.4)),
    };
  }
  return out;
}

export function parseLooseDate(value: string) {
  const text = str(value).toLowerCase();
  const year = text.match(/(19|20)\d{2}/)?.[0] || "";
  const named = MONTHS.find((item) => item.keys.filter((key) => key.length > 2).some((key) => text.includes(key)));
  const numeric = text.match(/\b(0?[1-9]|1[0-2])\b/);
  const month = named?.num || (numeric && !year ? numeric[1].padStart(2, "0") : "") || "";
  return { mois: month, annee: year };
}

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function monthShort(mois: string, lang: "fr" | "en" = "fr") {
  const num = mois.padStart(2, "0");
  if (lang === "en") return MONTHS_EN[Number(num) - 1] || "";
  return MONTHS.find((item) => item.num === num)?.short || "";
}

export function formatMonthYear(
  mois: string,
  annee: string,
  style: "month-year" | "year" = "month-year",
  lang: "fr" | "en" = "fr",
) {
  if (!annee && !mois) return "";
  if (style === "year" || !mois) return annee;
  const label = monthShort(mois, lang);
  return [label, annee].filter(Boolean).join(" ");
}

export function formatExperienceDates(
  item: ResumeExperience,
  style: "month-year" | "year" = "month-year",
  lang: "fr" | "en" = "fr",
) {
  const start = formatMonthYear(item.date_debut_mois, item.date_debut_annee, style, lang);
  const end = item.en_cours ? (lang === "en" ? "Present" : "Présent") : formatMonthYear(item.date_fin_mois, item.date_fin_annee, style, lang);
  if (start && end) return `${start} – ${end}`;
  return start || end;
}

export function formatFormationDates(item: ResumeFormation) {
  if (item.date_debut_annee && item.date_fin_annee && item.date_debut_annee !== item.date_fin_annee) {
    return `${item.date_debut_annee} – ${item.date_fin_annee}`;
  }
  return item.date_fin_annee || item.date_debut_annee;
}

export function joinVisible(parts: Array<string | undefined | null>, sep = " · ") {
  return parts.map((part) => str(part)).filter(Boolean).join(sep);
}

export function fullName(data: ResumeData) {
  return joinVisible([data.identite.prenom, data.identite.nom], " ");
}

export function contactLine(data: ResumeData) {
  const city = joinVisible([data.contact.code_postal, data.contact.ville, data.contact.pays], " ");
  return joinVisible([
    data.contact.telephone,
    data.contact.email,
    data.contact.adresse,
    city,
    data.contact.linkedin,
    data.contact.portfolio,
    data.contact.github,
  ]);
}

function splitLocation(location: string) {
  const text = str(location);
  const postal = text.match(/\b\d{5}\b/)?.[0] || "";
  const pays = /france/i.test(text) ? "France" : "";
  const ville = text
    .replace(/\b\d{5}\b/, "")
    .replace(/france/gi, "")
    .replace(/[,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return { ville, code_postal: postal, pays };
}

function competenceFromSkill(nom: string): ResumeCompetence {
  const tools = /excel|sap|anaplan|power bi|power query|cegid|office|sql|python|tableau/i;
  return { nom, categorie: tools.test(nom) ? "Outil" : "Technique", niveau: "" };
}

function langueFromLine(line: string): ResumeLangue {
  const [langue, ...rest] = line.split(/[:\-–]/);
  return { langue: str(langue), niveau: str(rest.join(" ")) };
}

export function emptyExperience(): ResumeExperience {
  return {
    poste: "",
    entreprise: "",
    secteur: "",
    type_contrat: "",
    ville: "",
    date_debut_mois: "",
    date_debut_annee: "",
    date_fin_mois: "",
    date_fin_annee: "",
    en_cours: false,
    missions: [],
    resultats: [],
  };
}

export function emptyFormation(): ResumeFormation {
  return {
    diplome: "",
    etablissement: "",
    ville: "",
    date_debut_annee: "",
    date_fin_annee: "",
    mention_ou_details: "",
  };
}

export function normalizeResume(input: unknown): ResumeData {
  const base = emptyResume();
  if (!input || typeof input !== "object") return base;
  const raw = input as Record<string, unknown>;
  if (!raw.identite && (raw.name || raw.experience || raw.professional_title)) {
    return cvDataToResume(normalizeCv(raw as Partial<CvData>));
  }
  const identite = (raw.identite || {}) as Record<string, unknown>;
  const contact = (raw.contact || {}) as Record<string, unknown>;
  return repairResumeIdentity({
    identite: {
      prenom: str(identite.prenom),
      nom: str(identite.nom),
      titre_poste: str(identite.titre_poste),
      photo_url: str(identite.photo_url),
      age: str(identite.age),
      date_naissance: str(identite.date_naissance),
      permis: str(identite.permis),
      nationalite: str(identite.nationalite),
      accroche: str(identite.accroche),
    },
    contact: {
      telephone: str(contact.telephone),
      email: str(contact.email),
      adresse: str(contact.adresse),
      code_postal: str(contact.code_postal),
      ville: str(contact.ville),
      pays: str(contact.pays),
      linkedin: str(contact.linkedin),
      portfolio: str(contact.portfolio),
      github: str(contact.github),
    },
    experiences: Array.isArray(raw.experiences)
      ? raw.experiences.map((item) => {
          const row = (item || {}) as Record<string, unknown>;
          return {
            poste: str(row.poste),
            entreprise: str(row.entreprise),
            secteur: str(row.secteur),
            type_contrat: str(row.type_contrat),
            ville: str(row.ville),
            date_debut_mois: str(row.date_debut_mois),
            date_debut_annee: str(row.date_debut_annee),
            date_fin_mois: str(row.date_fin_mois),
            date_fin_annee: str(row.date_fin_annee),
            en_cours: Boolean(row.en_cours),
            missions: Array.isArray(row.missions) ? row.missions.map((item) => str(item)) : [],
            resultats: Array.isArray(row.resultats) ? row.resultats.map((item) => str(item)).filter(Boolean) : [],
          };
        })
      : [],
    formations: Array.isArray(raw.formations)
      ? raw.formations.map((item) => {
          const row = (item || {}) as Record<string, unknown>;
          return {
            diplome: str(row.diplome),
            etablissement: str(row.etablissement),
            ville: str(row.ville),
            date_debut_annee: str(row.date_debut_annee),
            date_fin_annee: str(row.date_fin_annee),
            mention_ou_details: str(row.mention_ou_details),
          };
        })
      : [],
    competences: Array.isArray(raw.competences)
      ? raw.competences.map((item) => {
          if (typeof item === "string") return competenceFromSkill(item);
          const row = (item || {}) as Record<string, unknown>;
          return { nom: str(row.nom), categorie: str(row.categorie), niveau: str(row.niveau) };
        })
      : [],
    langues: Array.isArray(raw.langues)
      ? raw.langues.map((item) => {
          if (typeof item === "string") return langueFromLine(item);
          const row = (item || {}) as Record<string, unknown>;
          return { langue: str(row.langue), niveau: str(row.niveau) };
        })
      : [],
    certifications: list(raw.certifications),
    atouts: list(raw.atouts),
    centres_interet: list(raw.centres_interet),
    projets: Array.isArray(raw.projets)
      ? raw.projets.map((item) => {
          const row = (item || {}) as Record<string, unknown>;
          return { nom: str(row.nom), description: str(row.description) };
        })
      : [],
    references: Array.isArray(raw.references)
      ? raw.references.map((item) => {
          const row = (item || {}) as Record<string, unknown>;
          return { nom: str(row.nom), poste: str(row.poste), contact: str(row.contact) };
        })
      : [],
    blocs_custom: Array.isArray(raw.blocs_custom)
      ? raw.blocs_custom.map((item) => {
          const row = (item || {}) as Record<string, unknown>;
          return { titre: str(row.titre), contenu: str(row.contenu) };
        })
      : [],
    theme: normalizeTheme(raw.theme as ResumeTheme),
    raw_text: str(raw.raw_text),
  });
}

export function cvDataToResume(cvInput: Partial<CvData> | CvData): ResumeData {
  const cv = normalizeCv(cvInput);
  const place = splitLocation(cv.location);
  return normalizeResume({
    identite: {
      prenom: cv.prenom,
      nom: cv.nom,
      titre_poste: cv.professional_title,
      photo_url: cv.photo || "",
      age: "",
      date_naissance: "",
      permis: "",
      nationalite: "",
      accroche: cv.summary,
    },
    contact: {
      telephone: cv.phone,
      email: cv.email,
      adresse: "",
      code_postal: place.code_postal,
      ville: place.ville,
      pays: place.pays,
      linkedin: cv.linkedin,
      portfolio: "",
      github: "",
    },
    experiences: cv.experience.map((item) => {
      const start = parseLooseDate(item.start_date);
      const end = parseLooseDate(item.end_date);
      const ongoing = /présent|present|aujourd|cours/i.test(item.end_date);
      return {
        poste: item.job_title,
        entreprise: item.company,
        secteur: "",
        type_contrat: "",
        ville: item.location,
        date_debut_mois: start.mois,
        date_debut_annee: start.annee,
        date_fin_mois: ongoing ? "" : end.mois,
        date_fin_annee: ongoing ? "" : end.annee,
        en_cours: ongoing,
        missions: item.bullets,
        resultats: [],
      };
    }),
    formations: cv.education.map((item) => ({
      diplome: item.degree,
      etablissement: item.institution,
      ville: item.location,
      date_debut_annee: "",
      date_fin_annee: item.year,
      mention_ou_details: "",
    })),
    competences: cv.skills.map(competenceFromSkill),
    langues: cv.languages.map(langueFromLine),
    certifications: cv.certifications,
    atouts: cv.strengths,
    centres_interet: cv.interests,
    projets: [],
    references: [],
    blocs_custom: (cv.layout?.extraBlocks || []).map((block) => ({ titre: "", contenu: block.text })),
    theme: {
      template: cv.layout?.template || "classique",
      color: cv.layout?.color || "#1e3a5f",
      fontSize: cv.layout?.fontSize || 10.5,
      spacing: cv.layout?.spacing || 1.4,
      blockGap: 8,
      hiddenBlocks: [],
      blockOrder: [...DEFAULT_BLOCKS],
      blockStyles: {},
      photoScale: cv.layout?.photoScale || 1,
      photoX: cv.layout?.photoX || 50,
      photoY: cv.layout?.photoY || 50,
      photoSize: 86,
      photoShape: "circle",
      photoVisible: true,
      photoAlign: "center",
      photoFit: "cover",
      photoGap: 14,
      lang: "fr",
    },
    raw_text: cv.raw_text,
  });
}

export function resumeToCvData(resumeInput: ResumeData): CvData {
  const resume = normalizeResume(resumeInput);
  return normalizeCv({
    name: fullName(resume),
    prenom: resume.identite.prenom,
    nom: resume.identite.nom,
    professional_title: resume.identite.titre_poste,
    email: resume.contact.email,
    phone: resume.contact.telephone,
    location: joinVisible([resume.contact.ville, resume.contact.code_postal, resume.contact.pays], ", "),
    linkedin: resume.contact.linkedin,
    photo: resume.identite.photo_url || null,
    summary: resume.identite.accroche,
    skills: resume.competences.map((item) => item.nom).filter(Boolean),
    languages: resume.langues.map((item) => joinVisible([item.langue, item.niveau], " : ")).filter(Boolean),
    strengths: resume.atouts,
    interests: resume.centres_interet,
    certifications: resume.certifications,
    education: resume.formations.map((item) => ({
      degree: item.diplome,
      institution: item.etablissement,
      location: item.ville,
      year: formatFormationDates(item),
    })),
    experience: resume.experiences.map((item) => ({
      job_title: item.poste,
      company: item.entreprise,
      location: item.ville,
      start_date: formatMonthYear(item.date_debut_mois, item.date_debut_annee),
      end_date: item.en_cours ? "Présent" : formatMonthYear(item.date_fin_mois, item.date_fin_annee),
      bullets: item.missions.filter(Boolean),
    })),
    raw_text: resume.raw_text,
    layout: {
      template: resume.theme.template,
      color: resume.theme.color,
      fontSize: resume.theme.fontSize,
      spacing: resume.theme.spacing,
      sectionOrder: ["profil", "experiences", "formations", "competences", "certifications", "langues", "atouts", "centres_interet"],
      hiddenSections: [],
      extraBlocks: resume.blocs_custom.map((block, index) => ({ id: `custom-${index}`, text: joinVisible([block.titre, block.contenu], " — ") })),
      photoScale: resume.theme.photoScale,
      photoX: resume.theme.photoX,
      photoY: resume.theme.photoY,
    },
  });
}

export function applyTailoredCv(resume: ResumeData, tailored: CvData): ResumeData {
  const next = normalizeResume(resume);
  const skillOrder = tailored.skills.map((item) => item.toLowerCase());
  next.competences = [...next.competences].sort(
    (a, b) => skillOrder.indexOf(a.nom.toLowerCase()) - skillOrder.indexOf(b.nom.toLowerCase()),
  );
  next.identite.accroche = tailored.summary || next.identite.accroche;
  next.experiences = next.experiences.map((item) => {
    const match = tailored.experience.find(
      (job) => job.company === item.entreprise && job.job_title === item.poste,
    );
    return match ? { ...item, missions: match.bullets } : item;
  });
  return next;
}

export function blockFilled(data: ResumeData, block: ResumeTheme["blockOrder"][number]) {
  if (block === "identite") return Boolean(fullName(data) || data.identite.titre_poste);
  if (block === "contact") return Boolean(contactLine(data));
  if (block === "accroche") return Boolean(data.identite.accroche);
  if (block === "experiences") return data.experiences.some((item) => item.poste || item.entreprise);
  if (block === "formations") return data.formations.some((item) => item.diplome || item.etablissement);
  if (block === "competences") return data.competences.length > 0;
  if (block === "langues") return data.langues.length > 0;
  if (block === "certifications") return data.certifications.length > 0;
  if (block === "atouts") return data.atouts.length > 0;
  if (block === "centres_interet") return data.centres_interet.length > 0;
  if (block === "projets") return data.projets.length > 0;
  if (block === "references") return data.references.length > 0;
  if (block === "blocs_custom") return data.blocs_custom.some((item) => item.titre || item.contenu);
  return false;
}
