import type { LayoutEngine, ResumeBlockId, TemplateGroup } from "./types";

export type SkillStyle = "list" | "badges" | "bars";
export type PhotoStyle = "circle" | "square" | "rounded" | "none";
export type TemplateLook = "classic" | "pastel" | "navy" | "noir" | "elegant";

export type TemplateVariant = {
  id: string;
  label: string;
  hint: string;
  group: TemplateGroup;
  engine: LayoutEngine;
  color: string;
  accent: string;
  paper: string;
  ink: string;
  font: string;
  headingFont: string;
  photo: PhotoStyle;
  photoRing: boolean;
  skillStyle: SkillStyle;
  dateStyle: "month-year" | "year";
  detail: "ats" | "detailed";
  compact: boolean;
  look: TemplateLook;
};

const ALL_BLOCKS: ResumeBlockId[] = [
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

export const TEMPLATE_BLOCKS = ALL_BLOCKS;

export const COLOR_PALETTE = ["#1e3a5f", "#0f2744", "#b42318", "#9d174d", "#c4a574", "#1f4d3a", "#334155", "#6d28d9"];

function v(
  id: string,
  label: string,
  group: TemplateGroup,
  engine: LayoutEngine,
  color: string,
  extra: Partial<TemplateVariant> = {},
): TemplateVariant {
  return {
    id,
    label,
    hint: extra.hint || label,
    group,
    engine,
    color,
    accent: extra.accent || color,
    paper: extra.paper || "#ffffff",
    ink: extra.ink || "#1b2430",
    font: extra.font || '"Segoe UI", Calibri, Arial, sans-serif',
    headingFont: extra.headingFont || extra.font || '"Segoe UI", Calibri, Arial, sans-serif',
    photo: extra.photo || (engine === "single-column" ? "none" : "circle"),
    photoRing: extra.photoRing ?? engine !== "single-column",
    skillStyle: extra.skillStyle || "badges",
    dateStyle: extra.dateStyle || "month-year",
    detail: extra.detail || (group === "ats" ? "ats" : "detailed"),
    compact: extra.compact ?? group === "ats",
    look: extra.look || "classic",
  };
}

export const TEMPLATE_CATALOG: TemplateVariant[] = [
  v("maxime-navy", "Marine photo", "homme", "sidebar-left", "#0f2744", {
    hint: "Bandeau marine, photo, barres de compétences.",
    look: "navy",
    skillStyle: "bars",
    photoRing: true,
  }),
  v("jane-noir", "Noir accent", "homme", "sidebar-left", "#e11d2e", {
    hint: "Fond sombre, photo cerclée, frise et barres.",
    look: "noir",
    paper: "#1b1e24",
    ink: "#f3f4f6",
    skillStyle: "bars",
    photoRing: true,
  }),
  v("h-frise", "Frise claire", "homme", "timeline", "#0f4c81", {
    hint: "Parcours en frise, lecture simple.",
    skillStyle: "badges",
    compact: true,
  }),
  v("emilie-pastel", "Pastel élégant", "femme", "sidebar-left", "#c97b84", {
    hint: "Tons doux, photo, titres élégants, pastilles.",
    look: "pastel",
    paper: "#fffaf8",
    headingFont: "Georgia, 'Times New Roman', serif",
    skillStyle: "badges",
    photoRing: true,
  }),
  v("camilla-elegant", "Élégant doré", "femme", "top-header", "#c4a574", {
    hint: "En-tête clair, photo, pastilles, dates à droite.",
    look: "elegant",
    paper: "#fffdf8",
    headingFont: "Georgia, 'Times New Roman', serif",
    skillStyle: "badges",
    photoRing: true,
  }),
  v("f-sauge", "Sauge", "femme", "sidebar-right", "#3f6212", {
    hint: "Colonne verte, lecture douce.",
    look: "pastel",
    paper: "#f7faf6",
  }),
  v("ats-epure", "Épuré ATS", "ats", "single-column", "#1e3a5f", {
    hint: "Une colonne, sans photo, texte simple.",
    detail: "ats",
    compact: true,
    photo: "none",
    photoRing: false,
    skillStyle: "list",
  }),
  v("ats-classique", "ATS classique", "ats", "single-column", "#111827", {
    detail: "ats",
    compact: true,
    photo: "none",
    photoRing: false,
    skillStyle: "list",
  }),
  v("ats-finance", "ATS finance", "ats", "single-column", "#1e3a5f", {
    detail: "ats",
    compact: true,
    photo: "none",
    photoRing: false,
    skillStyle: "list",
    font: "Calibri, Arial, sans-serif",
  }),
  v("finance-navy", "Finance marine", "finance", "sidebar-left", "#0f2744", {
    hint: "Colonne marine, photo, lecture corporate.",
    look: "navy",
    skillStyle: "bars",
    photoRing: true,
  }),
  v("finance-ardoise", "Finance ardoise", "finance", "top-header", "#334155", {
    hint: "En-tête sobre, dates alignées, sans fioriture.",
    look: "classic",
    skillStyle: "list",
    photo: "rounded",
  }),
  v("tech-cyan", "Tech cyan", "tech", "timeline", "#0e7490", {
    hint: "Frise moderne, pastilles, photo discrète.",
    look: "classic",
    skillStyle: "badges",
    compact: true,
  }),
  v("tech-nuit", "Tech nuit", "tech", "sidebar-right", "#1e293b", {
    hint: "Colonne sombre à droite, chips, photo.",
    look: "noir",
    paper: "#0f172a",
    ink: "#e2e8f0",
    skillStyle: "badges",
  }),
  v("creatif-corail", "Créatif corail", "creatif", "sidebar-left", "#e11d48", {
    hint: "Colonne colorée, photo ronde, pastilles.",
    look: "pastel",
    paper: "#fff7f7",
    skillStyle: "badges",
    photoRing: true,
  }),
  v("creatif-atelier", "Créatif atelier", "creatif", "top-header", "#7c3aed", {
    hint: "Bandeau violet, photo, blocs aérés.",
    look: "elegant",
    headingFont: "Georgia, 'Times New Roman', serif",
    skillStyle: "badges",
  }),
];

export const TEMPLATE_GROUPS: Array<{ id: TemplateGroup; label: string }> = [
  { id: "homme", label: "Homme" },
  { id: "femme", label: "Femme" },
  { id: "ats", label: "ATS" },
  { id: "finance", label: "Finance / Corporate" },
  { id: "tech", label: "Tech / Moderne" },
  { id: "creatif", label: "Créatif" },
];

const LEGACY: Record<string, string> = {
  classique: "maxime-navy",
  moderne: "h-frise",
  epure: "ats-epure",
  dynamique: "camilla-elegant",
  "modele-sidebar": "maxime-navy",
  "amine-colonnes": "maxime-navy",
  "h-ardoise": "maxime-navy",
  "h-foret": "h-frise",
  "h-charbon": "jane-noir",
  "h-acier": "h-frise",
  "h01-finance-navy": "maxime-navy",
  "h06-acier": "h-frise",
  "f-rose": "emilie-pastel",
  "f-lilas": "camilla-elegant",
  "f-prune": "emilie-pastel",
  "f01-rose-poudre": "emilie-pastel",
};

export function resolveTemplateId(id: string) {
  return LEGACY[id] || id;
}

export function getVariant(id: string): TemplateVariant {
  const resolved = resolveTemplateId(id);
  return TEMPLATE_CATALOG.find((item) => item.id === resolved) || TEMPLATE_CATALOG[0];
}
