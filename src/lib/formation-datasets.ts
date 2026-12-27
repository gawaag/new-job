export type DatasetColumn = {
  name: string;
  meaning: string;
};

export type FormationDataset = {
  id: string;
  file: string;
  title: string;
  group: "Faits" | "Dimensions Power BI";
  description: string;
  columns: DatasetColumn[];
};

export const DATASET_NOTICE =
  "Données fictives pédagogiques de Hyperysco Industrie SAS (exercices 2025-2026). Ce ne sont pas les livres réels d'une entreprise.";

export const DATASET_ZIP = {
  file: "hyperysco-datasets-2025-2026.zip",
  title: "Tous les fichiers CSV",
};

export const FORMATION_DATASETS: FormationDataset[] = [
  {
    id: "grand-livre",
    file: "hyperysco-grand-livre-2025-2026.csv",
    title: "Grand livre",
    group: "Faits",
    description: "Écritures équilibrées 2025-2026, journaux, comptes, centres de coût et sites.",
    columns: [
      { name: "societe", meaning: "Raison sociale fictive" },
      { name: "exercice", meaning: "Année comptable" },
      { name: "periode", meaning: "Mois au format AAAA-MM" },
      { name: "date_ecriture", meaning: "Date de l'écriture" },
      { name: "journal", meaning: "Journal (VE, AC, PA, OD, BQ)" },
      { name: "piece", meaning: "Numéro de pièce" },
      { name: "compte", meaning: "Compte du plan pédagogique" },
      { name: "libelle_compte", meaning: "Libellé du compte" },
      { name: "libelle_ecriture", meaning: "Libellé de l'écriture" },
      { name: "debit", meaning: "Montant au débit, virgule décimale" },
      { name: "credit", meaning: "Montant au crédit, virgule décimale" },
      { name: "centre_cout", meaning: "Code centre de coût" },
      { name: "site", meaning: "Code site" },
      { name: "devise", meaning: "Devise (EUR)" },
      { name: "mention_pedagogique", meaning: "Rappel : données fictives" },
    ],
  },
  {
    id: "revenus-marges",
    file: "hyperysco-revenus-marges-2025-2026.csv",
    title: "Revenus et marges",
    group: "Faits",
    description: "Chiffre d'affaires, coûts et marge brute par mois, site et produit.",
    columns: [
      { name: "societe", meaning: "Raison sociale fictive" },
      { name: "annee", meaning: "Année" },
      { name: "mois", meaning: "Mois (1-12)" },
      { name: "periode", meaning: "Mois au format AAAA-MM" },
      { name: "site", meaning: "Code site" },
      { name: "famille_produit", meaning: "Famille de produits" },
      { name: "produit", meaning: "Code produit" },
      { name: "libelle_produit", meaning: "Nom du produit" },
      { name: "quantite", meaning: "Quantité vendue" },
      { name: "ca_ht", meaning: "Chiffre d'affaires HT" },
      { name: "cout_matieres", meaning: "Coût matières" },
      { name: "cout_main_oeuvre", meaning: "Coût main-d'œuvre directe" },
      { name: "cout_indirect", meaning: "Coûts indirects de production" },
      { name: "marge_brute", meaning: "CA HT moins les coûts" },
      { name: "taux_marge", meaning: "Marge brute / CA HT" },
      { name: "mention_pedagogique", meaning: "Rappel : données fictives" },
    ],
  },
  {
    id: "personnel",
    file: "hyperysco-personnel-2025-2026.csv",
    title: "Personnel",
    group: "Faits",
    description: "Effectifs fictifs, ETP, salaires bruts et coût total employeur.",
    columns: [
      { name: "societe", meaning: "Raison sociale fictive" },
      { name: "annee", meaning: "Année" },
      { name: "mois", meaning: "Mois (1-12)" },
      { name: "periode", meaning: "Mois au format AAAA-MM" },
      { name: "matricule", meaning: "Matricule fictif" },
      { name: "nom", meaning: "Nom fictif" },
      { name: "prenom", meaning: "Prénom fictif" },
      { name: "site", meaning: "Code site" },
      { name: "service", meaning: "Service" },
      { name: "poste", meaning: "Intitulé de poste" },
      { name: "contrat", meaning: "CDI, CDD ou apprentissage" },
      { name: "etp", meaning: "Équivalent temps plein" },
      { name: "salaire_brut", meaning: "Salaire brut mensuel" },
      { name: "charges_patronales", meaning: "Charges patronales estimées" },
      { name: "cout_total", meaning: "Salaire brut + charges" },
      { name: "mention_pedagogique", meaning: "Rappel : données fictives" },
    ],
  },
  {
    id: "capex",
    file: "hyperysco-capex-2025-2026.csv",
    title: "Capex",
    group: "Faits",
    description: "Investissements fictifs, mise en service, durée d'amortissement et statut.",
    columns: [
      { name: "societe", meaning: "Raison sociale fictive" },
      { name: "id_projet", meaning: "Identifiant du projet" },
      { name: "libelle", meaning: "Description de l'investissement" },
      { name: "site", meaning: "Code site" },
      { name: "categorie", meaning: "Machine, informatique, bâtiment, véhicule" },
      { name: "date_commande", meaning: "Date de commande" },
      { name: "date_mise_en_service", meaning: "Date de mise en service" },
      { name: "montant_ht", meaning: "Montant HT investi" },
      { name: "duree_amort_ans", meaning: "Durée d'amortissement en années" },
      { name: "amort_annuel", meaning: "Dotation annuelle linéaire" },
      { name: "statut", meaning: "En cours, en service ou reporté" },
      { name: "mention_pedagogique", meaning: "Rappel : données fictives" },
    ],
  },
  {
    id: "ifrs16",
    file: "hyperysco-ifrs16-2025-2026.csv",
    title: "IFRS 16",
    group: "Faits",
    description: "Contrats de location fictifs : droit d'utilisation, dette, amortissement et intérêts.",
    columns: [
      { name: "societe", meaning: "Raison sociale fictive" },
      { name: "id_contrat", meaning: "Identifiant du contrat" },
      { name: "bien", meaning: "Bien loué" },
      { name: "site", meaning: "Code site" },
      { name: "bailleur", meaning: "Bailleur fictif" },
      { name: "date_debut", meaning: "Début du contrat" },
      { name: "date_fin", meaning: "Fin du contrat" },
      { name: "duree_mois", meaning: "Durée en mois" },
      { name: "loyer_mensuel", meaning: "Loyer mensuel HT" },
      { name: "taux_actualisation", meaning: "Taux d'actualisation annuel" },
      { name: "droit_utilisation_initial", meaning: "Droit d'utilisation à l'origine" },
      { name: "dette_initiale", meaning: "Dette de location à l'origine" },
      { name: "dette_fin_2025", meaning: "Dette restante au 31/12/2025" },
      { name: "dette_fin_2026", meaning: "Dette restante au 31/12/2026" },
      { name: "amort_2025", meaning: "Amortissement du droit en 2025" },
      { name: "amort_2026", meaning: "Amortissement du droit en 2026" },
      { name: "interets_2025", meaning: "Intérêts IFRS 16 en 2025" },
      { name: "interets_2026", meaning: "Intérêts IFRS 16 en 2026" },
      { name: "mention_pedagogique", meaning: "Rappel : données fictives" },
    ],
  },
  {
    id: "dim-temps",
    file: "hyperysco-dim-temps.csv",
    title: "Dimension temps",
    group: "Dimensions Power BI",
    description: "Calendrier 2025-2026 pour relier les faits dans Power BI.",
    columns: [
      { name: "date", meaning: "Date du jour" },
      { name: "annee", meaning: "Année" },
      { name: "trimestre", meaning: "Trimestre (1-4)" },
      { name: "mois", meaning: "Mois (1-12)" },
      { name: "nom_mois", meaning: "Nom du mois en français" },
      { name: "periode", meaning: "Mois au format AAAA-MM" },
      { name: "semaine", meaning: "Numéro de semaine ISO" },
      { name: "jour_semaine", meaning: "Nom du jour" },
      { name: "est_weekend", meaning: "Oui ou Non" },
    ],
  },
  {
    id: "dim-comptes",
    file: "hyperysco-dim-comptes.csv",
    title: "Dimension comptes",
    group: "Dimensions Power BI",
    description: "Plan de comptes pédagogique utilisé par le grand livre.",
    columns: [
      { name: "compte", meaning: "Numéro de compte" },
      { name: "libelle", meaning: "Libellé" },
      { name: "classe", meaning: "Classe PCG simplifiée" },
      { name: "nature", meaning: "Bilan ou résultat" },
      { name: "rubrique", meaning: "Rubrique de reporting" },
    ],
  },
  {
    id: "dim-centres",
    file: "hyperysco-dim-centres-cout.csv",
    title: "Dimension centres de coût",
    group: "Dimensions Power BI",
    description: "Centres de coût fictifs rattachés aux sites.",
    columns: [
      { name: "centre_cout", meaning: "Code centre" },
      { name: "libelle", meaning: "Nom du centre" },
      { name: "site", meaning: "Code site" },
      { name: "responsable", meaning: "Responsable fictif" },
    ],
  },
  {
    id: "dim-produits",
    file: "hyperysco-dim-produits.csv",
    title: "Dimension produits",
    group: "Dimensions Power BI",
    description: "Catalogue produits fictif pour les analyses de marge.",
    columns: [
      { name: "produit", meaning: "Code produit" },
      { name: "libelle", meaning: "Nom du produit" },
      { name: "famille_produit", meaning: "Famille" },
      { name: "unite", meaning: "Unité de vente" },
    ],
  },
  {
    id: "dim-sites",
    file: "hyperysco-dim-sites.csv",
    title: "Dimension sites",
    group: "Dimensions Power BI",
    description: "Sites fictifs de Hyperysco Industrie SAS.",
    columns: [
      { name: "site", meaning: "Code site" },
      { name: "nom", meaning: "Nom du site" },
      { name: "ville", meaning: "Ville" },
      { name: "region", meaning: "Région" },
      { name: "activite", meaning: "Usine, entrepôt ou siège" },
    ],
  },
];

export function datasetHref(file: string) {
  return `/datasets/${file}`;
}
