export type Role = "user" | "admin";

export type User = {
  id: number;
  email: string;
  name: string;
  role: Role;
  target_title: string;
  target_location: string;
  target_country: string;
  target_contract: string;
  cv_color: string;
  created_at: string;
};

export type JobStatus = "open" | "applied" | "followup" | "interview" | "offer" | "closed" | "cancelled" | "hidden";

export type Experience = {
  job_title: string;
  company: string;
  location: string;
  start_date: string;
  end_date: string;
  bullets: string[];
};

export type Education = {
  degree: string;
  institution: string;
  location: string;
  year: string;
};

export type CvTemplateId = string;
export type CvLang = "fr" | "en";
export type TemplateGroup = "homme" | "femme" | "ats" | "finance" | "tech" | "creatif";
export type LayoutEngine = "sidebar-left" | "sidebar-right" | "top-header" | "single-column" | "timeline";

export type CvSectionId =
  | "profil"
  | "experiences"
  | "formations"
  | "competences"
  | "certifications"
  | "langues"
  | "atouts"
  | "centres_interet";

export type CvExtraBlock = {
  id: string;
  text: string;
};

export type CvLayout = {
  template: CvTemplateId;
  color: string;
  fontSize: number;
  spacing: number;
  sectionOrder: CvSectionId[];
  hiddenSections: CvSectionId[];
  extraBlocks: CvExtraBlock[];
  photoScale: number;
  photoX: number;
  photoY: number;
};

export type CvData = {
  name: string;
  prenom: string;
  nom: string;
  professional_title: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  photo: string | null;
  summary: string;
  skills: string[];
  languages: string[];
  strengths: string[];
  interests: string[];
  certifications: string[];
  education: Education[];
  experience: Experience[];
  raw_text: string;
  layout: CvLayout;
};

export type StructuredCv = {
  photo: string | null;
  nom: string;
  prenom: string;
  titre: string;
  contact: {
    telephone: string;
    email: string;
    ville: string;
    linkedin: string;
  };
  profil: string;
  experiences: Array<{
    poste: string;
    entreprise: string;
    ville: string;
    date_debut: string;
    date_fin: string;
    missions: string[];
  }>;
  formations: Array<{
    diplome: string;
    etablissement: string;
    ville: string;
    annee: string;
  }>;
  competences: string[];
  certifications: string[];
  langues: string[];
  atouts: string[];
  centres_interet: string[];
};

export type Job = {
  id: number;
  source: string;
  source_id: string;
  title: string;
  company: string;
  location: string;
  contract: string;
  description: string;
  url: string;
  posted_at: string;
  scraped_at: string;
  easy_apply?: number | boolean | null;
};

export type UserJob = {
  user_id: number;
  job_id: number;
  selected: number;
  match_score: number;
  tailored_json: string | null;
  cover_letter: string | null;
  generated_at: string | null;
  status: JobStatus;
  letter_variant: number;
};

export type DateFilter = "all" | "today" | "yesterday" | "week" | "month";

export type SearchCriteria = {
  what: string;
  city: string;
  country: string;
  contract: string;
  posted?: DateFilter;
};

export type ResumeBlockId =
  | "identite"
  | "contact"
  | "accroche"
  | "experiences"
  | "formations"
  | "competences"
  | "langues"
  | "certifications"
  | "atouts"
  | "centres_interet"
  | "projets"
  | "references"
  | "blocs_custom";

export type CvSelection = ResumeBlockId | "photo";

export type BlockAlign = "left" | "center" | "right";
export type BlockValign = "top" | "middle" | "bottom";
export type PhotoShape = "circle" | "rounded" | "square";
export type PhotoFit = "cover" | "contain";

export type BlockStyle = {
  marginTop: number;
  marginBottom: number;
  padding: number;
  align: BlockAlign;
  valign: BlockValign;
  fontSize: number;
  lineHeight: number;
};

export type ResumeTheme = {
  template: CvTemplateId;
  color: string;
  fontSize: number;
  spacing: number;
  blockGap: number;
  hiddenBlocks: ResumeBlockId[];
  blockOrder: ResumeBlockId[];
  blockStyles: Partial<Record<ResumeBlockId, BlockStyle>>;
  photoScale: number;
  photoX: number;
  photoY: number;
  photoSize: number;
  photoShape: PhotoShape;
  photoVisible: boolean;
  photoAlign: BlockAlign;
  photoFit: PhotoFit;
  photoGap: number;
  lang: CvLang;
};

export type ResumeExperience = {
  poste: string;
  entreprise: string;
  secteur: string;
  type_contrat: string;
  ville: string;
  date_debut_mois: string;
  date_debut_annee: string;
  date_fin_mois: string;
  date_fin_annee: string;
  en_cours: boolean;
  missions: string[];
  resultats: string[];
};

export type ResumeFormation = {
  diplome: string;
  etablissement: string;
  ville: string;
  date_debut_annee: string;
  date_fin_annee: string;
  mention_ou_details: string;
};

export type ResumeCompetence = {
  nom: string;
  categorie: string;
  niveau: string;
};

export type ResumeLangue = {
  langue: string;
  niveau: string;
};

export type ResumeProjet = {
  nom: string;
  description: string;
};

export type ResumeReference = {
  nom: string;
  poste: string;
  contact: string;
};

export type ResumeCustomBlock = {
  titre: string;
  contenu: string;
};

export type ResumeData = {
  identite: {
    prenom: string;
    nom: string;
    titre_poste: string;
    photo_url: string;
    age: string;
    date_naissance: string;
    permis: string;
    nationalite: string;
    accroche: string;
  };
  contact: {
    telephone: string;
    email: string;
    adresse: string;
    code_postal: string;
    ville: string;
    pays: string;
    linkedin: string;
    portfolio: string;
    github: string;
  };
  experiences: ResumeExperience[];
  formations: ResumeFormation[];
  competences: ResumeCompetence[];
  langues: ResumeLangue[];
  certifications: string[];
  atouts: string[];
  centres_interet: string[];
  projets: ResumeProjet[];
  references: ResumeReference[];
  blocs_custom: ResumeCustomBlock[];
  theme: ResumeTheme;
  raw_text: string;
};
