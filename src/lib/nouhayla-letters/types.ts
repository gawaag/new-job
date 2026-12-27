export type NouhaylaLetterFamily =
  | "controle_gestion"
  | "controle_financier"
  | "audit_interne"
  | "audit_externe"
  | "data_bi";

export type NouhaylaLetterLang = "fr" | "en";

export type NouhaylaLetterModel = {
  id: number;
  title: string;
  family: NouhaylaLetterFamily;
  language: NouhaylaLetterLang;
  subject: string;
  body: string;
};

export type NouhaylaEnglishLetterModel = {
  id: string;
  number: number;
  title: string;
  family: NouhaylaLetterFamily;
  language: "en";
  subject: string;
  body: string;
};

export type OfferLetterVars = {
  poste: string;
  entreprise: string;
  ville: string;
  secteur: string;
};

export const FAMILY_LABELS_FR: Record<NouhaylaLetterFamily, string> = {
  controle_gestion: "Contrôle de gestion",
  controle_financier: "Contrôle financier",
  audit_interne: "Audit interne",
  audit_externe: "Audit externe",
  data_bi: "Data / BI",
};

export const NOUHAYLA_PDF_HEADER = [
  "Nouhayla Chebaibi",
  "Paris, France (Mobile France entière)",
  "(+33) 6 52 46 57 87",
  "nouhayla.chebaibi1@gmail.com",
  "LinkedIn : nouhayla chebaibi",
] as const;

export const NOUHAYLA_PDF_HEADER_EN = [
  "Nouhayla Chebaibi",
  "Paris, France (Mobile across France)",
  "(+33) 6 52 46 57 87",
  "nouhayla.chebaibi1@gmail.com",
  "LinkedIn: nouhayla chebaibi",
] as const;
