export type FormationCategory =
  | "Audit"
  | "Contrôle de gestion"
  | "SAP"
  | "Anaplan"
  | "Excel"
  | "Power BI"
  | "Power Query";

export type FormationLevel = "Débutant" | "Intermédiaire" | "Avancé";

export type FormationResource = {
  id: string;
  title: string;
  source: string;
  category: FormationCategory;
  level: FormationLevel;
  language: string;
  url: string;
  summary: string;
};

/**
 * Bibliothèque de départ. Pour ajouter une source plus tard :
 * 1. copier un objet ci-dessous ;
 * 2. donner un `id` unique ;
 * 3. coller l'URL officielle de la page ou du cours (jamais un identifiant YouTube inventé).
 */
export const FORMATION_RESOURCES: FormationResource[] = [
  {
    id: "oc-audit-politique",
    title: "Planifiez une politique d'audit au sein de votre entreprise",
    source: "OpenClassrooms",
    category: "Audit",
    level: "Intermédiaire",
    language: "Français",
    url: "https://openclassrooms.com/fr/courses/1756306-planifiez-une-politique-d-audit-au-sein-de-votre-entreprise",
    summary: "Stratégie, plan d'audit, préparation et réalisation des missions.",
  },
  {
    id: "cf-audit-legal",
    title: "Audit légal du commissaire aux comptes",
    source: "Compta-Facile",
    category: "Audit",
    level: "Intermédiaire",
    language: "Français",
    url: "https://www.compta-facile.com/audit-legal-cac-loi-pacte/",
    summary: "Seuils de certification, mission du CAC et contrôle des comptes.",
  },
  {
    id: "cf-circularisation",
    title: "La circularisation des tiers",
    source: "Compta-Facile",
    category: "Audit",
    level: "Débutant",
    language: "Français",
    url: "https://www.compta-facile.com/circularisation-demande-confirmation-directe-tiers/",
    summary: "Procédure de confirmation directe utilisée en audit et en clôture.",
  },
  {
    id: "oc-controle-gestion",
    title: "Réalisez des reportings et des budgets pour convaincre",
    source: "OpenClassrooms",
    category: "Contrôle de gestion",
    level: "Intermédiaire",
    language: "Français",
    url: "https://openclassrooms.com/fr/courses/4963261-realisez-des-reportings-et-des-budgets-pour-convaincre",
    summary: "Reporting, écarts, KPI, budgets et missions du contrôleur de gestion.",
  },
  {
    id: "oc-compta",
    title: "Initiez-vous à la comptabilité",
    source: "OpenClassrooms",
    category: "Contrôle de gestion",
    level: "Débutant",
    language: "Français",
    url: "https://openclassrooms.com/fr/courses/4801106-initiez-vous-a-la-comptabilite",
    summary: "Logique comptable, bilan et compte de résultat, utiles avant le reporting.",
  },
  {
    id: "sap-learning",
    title: "SAP Learning — catalogue officiel",
    source: "SAP Learning",
    category: "SAP",
    level: "Débutant",
    language: "Anglais",
    url: "https://learning.sap.com/",
    summary: "Point d'entrée des cours SAP, dont finance et controlling.",
  },
  {
    id: "sap-discovering-finance",
    title: "Discovering Finance",
    source: "SAP Learning",
    category: "SAP",
    level: "Débutant",
    language: "Anglais",
    url: "https://learning.sap.com/learning-journeys/discovering-finance",
    summary: "Parcours d'introduction à la finance SAP S/4HANA.",
  },
  {
    id: "sap-cost-management",
    title: "Outlining Cost Management and Profitability Analysis",
    source: "SAP Learning",
    category: "SAP",
    level: "Débutant",
    language: "Anglais",
    url: "https://learning.sap.com/courses/outlining-cost-management-and-profitability-analysis",
    summary: "Coûts, controlling et analyse de rentabilité dans SAP.",
  },
  {
    id: "anaplan-academy",
    title: "Anaplan Academy",
    source: "Anaplan Academy",
    category: "Anaplan",
    level: "Débutant",
    language: "Anglais",
    url: "https://www.anaplan.com/academy/",
    summary: "Formations, parcours et certifications Anaplan.",
  },
  {
    id: "anaplan-community-academy",
    title: "Academy — Anaplan Community",
    source: "Anaplan Academy",
    category: "Anaplan",
    level: "Débutant",
    language: "Anglais",
    url: "https://community.anaplan.com/categories/academy",
    summary: "Espace communautaire officiel pour les cours Anaplan Academy.",
  },
  {
    id: "excel-pratique-accueil",
    title: "Cours Excel — Excel-Pratique",
    source: "Excel-Pratique",
    category: "Excel",
    level: "Débutant",
    language: "Français",
    url: "https://www.excel-pratique.com/fr",
    summary: "Cours gratuits : bases, formules, tableaux et graphiques.",
  },
  {
    id: "excel-pratique-formules",
    title: "Formules de calculs et fonctions",
    source: "Excel-Pratique",
    category: "Excel",
    level: "Débutant",
    language: "Français",
    url: "https://excel-pratique.com/fr/cours/excel_formules_calculs_fonctions",
    summary: "Structure des formules, SOMME, MOYENNE et fonctions de base.",
  },
  {
    id: "excel-pratique-tcd",
    title: "Tableau croisé dynamique",
    source: "Excel-Pratique",
    category: "Excel",
    level: "Intermédiaire",
    language: "Français",
    url: "https://excel-pratique.com/fr/formation-excel/tableau-croise-dynamique",
    summary: "Créer, modifier et filtrer un TCD pour le reporting.",
  },
  {
    id: "oc-excel",
    title: "Maîtrisez les fondamentaux d'Excel",
    source: "OpenClassrooms",
    category: "Excel",
    level: "Débutant",
    language: "Français",
    url: "https://openclassrooms.com/fr/courses/7168336-maitrisez-les-fondamentaux-d-excel",
    summary: "Prise en main, formules, filtres et tableaux croisés dynamiques.",
  },
  {
    id: "cfo-accueil",
    title: "Formations Excel et Power BI — Le CFO Masqué",
    source: "Le CFO Masqué",
    category: "Excel",
    level: "Intermédiaire",
    language: "Français",
    url: "https://www.lecfomasque.com/",
    summary: "Cours et parcours pour contrôleurs de gestion et analystes.",
  },
  {
    id: "ms-power-bi",
    title: "Formation Microsoft Power BI",
    source: "Microsoft Learn Power BI FR",
    category: "Power BI",
    level: "Débutant",
    language: "Français",
    url: "https://learn.microsoft.com/fr-fr/training/powerplatform/power-bi",
    summary: "Parcours officiels pour se connecter aux données et créer des rapports.",
  },
  {
    id: "ms-power-bi-visualiser",
    title: "Préparer et visualiser des données avec Power BI",
    source: "Microsoft Learn Power BI FR",
    category: "Power BI",
    level: "Débutant",
    language: "Français",
    url: "https://learn.microsoft.com/fr-fr/training/paths/prepare-visualize-data-power-bi/",
    summary: "Parcours débutant : données, modèle et visuels Power BI.",
  },
  {
    id: "oc-power-bi",
    title: "Réalisez des dashboards avec Power BI",
    source: "OpenClassrooms",
    category: "Power BI",
    level: "Débutant",
    language: "Français",
    url: "https://openclassrooms.com/fr/courses/7110891-realisez-des-dashboards-avec-power-bi",
    summary: "Cas pratique de tableau de bord, nettoyage et modèle de données.",
  },
  {
    id: "ms-power-query-parcours",
    title: "Préparer des données à des fins d'analyse avec Power BI",
    source: "Microsoft Learn Power BI FR",
    category: "Power Query",
    level: "Intermédiaire",
    language: "Français",
    url: "https://learn.microsoft.com/fr-fr/training/paths/prepare-data-power-bi/",
    summary: "Power Query : extraire, profiler, nettoyer et charger les données.",
  },
  {
    id: "ms-power-query-ui",
    title: "Utiliser Power Query pour transformer des données",
    source: "Microsoft Learn Power BI FR",
    category: "Power Query",
    level: "Débutant",
    language: "Français",
    url: "https://learn.microsoft.com/fr-fr/power-query/power-query-ui",
    summary: "Documentation officielle de l'éditeur Power Query.",
  },
  {
    id: "cfo-power-query",
    title: "Excel — Introduction à Power Query et au langage M",
    source: "Le CFO Masqué",
    category: "Power Query",
    level: "Intermédiaire",
    language: "Français",
    url: "https://www.lecfomasque.com/formation-informatique-decisionnelle/excel-introduction-a-power-query-et-au-langage-m/",
    summary: "Importer, transformer et fusionner des données avec Power Query.",
  },
  {
    id: "cfo-power-query-pivot",
    title: "Formations Power Query et Power Pivot",
    source: "Le CFO Masqué",
    category: "Power Query",
    level: "Intermédiaire",
    language: "Français",
    url: "https://www.lecfomasque.com/formations-informatique-decisionnelle/excel-power-query-et-power-pivot/",
    summary: "Vue d'ensemble des formations Power Query / Power Pivot.",
  },
];

export const FORMATION_CATEGORIES: FormationCategory[] = [
  "Audit",
  "Contrôle de gestion",
  "SAP",
  "Anaplan",
  "Excel",
  "Power BI",
  "Power Query",
];
