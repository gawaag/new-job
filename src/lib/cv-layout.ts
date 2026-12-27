import type { CvLayout, CvSectionId, CvTemplateId } from "./types";

export const CV_TEMPLATES: Array<{ id: CvTemplateId; label: string; hint: string }> = [
  { id: "classique", label: "Classique / Finance", hint: "Bandeau bleu nuit, lecture sobre." },
  { id: "moderne", label: "Moderne / Tech", hint: "Photo ronde, badges, parcours clair." },
  { id: "epure", label: "Épuré / ATS", hint: "Une colonne, facile à lire pour un logiciel." },
  { id: "dynamique", label: "Dynamique / Commercial", hint: "En-tête fort et niveaux de compétences." },
];

export const DEFAULT_SECTIONS: CvSectionId[] = [
  "profil",
  "experiences",
  "formations",
  "competences",
  "certifications",
  "langues",
  "atouts",
  "centres_interet",
];

export const SECTION_LABELS: Record<CvSectionId, string> = {
  profil: "Profil",
  experiences: "Expériences",
  formations: "Formations",
  competences: "Compétences",
  certifications: "Certifications",
  langues: "Langues",
  atouts: "Atouts",
  centres_interet: "Centres d'intérêt",
};

export function defaultLayout(color = "#1e3a5f"): CvLayout {
  return {
    template: "classique",
    color,
    fontSize: 10.5,
    spacing: 1.4,
    sectionOrder: [...DEFAULT_SECTIONS],
    hiddenSections: [],
    extraBlocks: [],
    photoScale: 1,
    photoX: 50,
    photoY: 50,
  };
}

export function normalizeLayout(input?: Partial<CvLayout> | null, color?: string): CvLayout {
  const base = defaultLayout(color);
  if (!input) return base;
  const order = (input.sectionOrder || []).filter((id): id is CvSectionId => DEFAULT_SECTIONS.includes(id as CvSectionId));
  for (const id of DEFAULT_SECTIONS) {
    if (!order.includes(id)) order.push(id);
  }
  return {
    template: CV_TEMPLATES.some((item) => item.id === input.template) ? (input.template as CvTemplateId) : base.template,
    color: input.color || base.color,
    fontSize: clamp(Number(input.fontSize) || base.fontSize, 8.5, 14),
    spacing: clamp(Number(input.spacing) || base.spacing, 1.35, 1.8),
    sectionOrder: order,
    hiddenSections: (input.hiddenSections || []).filter((id): id is CvSectionId => DEFAULT_SECTIONS.includes(id as CvSectionId)),
    extraBlocks: Array.isArray(input.extraBlocks)
      ? input.extraBlocks
          .filter((block) => block && typeof block.id === "string")
          .map((block) => ({ id: block.id, text: String(block.text || "") }))
      : [],
    photoScale: clamp(Number(input.photoScale) || 1, 0.6, 1.8),
    photoX: clamp(Number(input.photoX) || 50, 0, 100),
    photoY: clamp(Number(input.photoY) || 50, 0, 100),
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
