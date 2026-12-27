import fs from "node:fs";
import path from "node:path";
import { crc32 } from "node:zlib";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "datasets");
const COMPANY = "Hyperysco Industrie SAS";
const NOTICE = "DONNEES FICTIVES PEDAGOGIQUES - ne pas utiliser comme comptes reels";
const ZIP_NAME = "hyperysco-datasets-2025-2026.zip";

type Row = Array<string | number>;

const SITES = [
  { site: "LYO", nom: "Usine de Lyon", ville: "Lyon", region: "Auvergne-Rhône-Alpes", activite: "Usine" },
  { site: "NAN", nom: "Usine de Nantes", ville: "Nantes", region: "Pays de la Loire", activite: "Usine" },
  { site: "LIL", nom: "Entrepôt de Lille", ville: "Lille", region: "Hauts-de-France", activite: "Entrepôt" },
  { site: "SIE", nom: "Siège Hyperysco", ville: "Lyon", region: "Auvergne-Rhône-Alpes", activite: "Siège" },
];

const CENTRES = [
  { centre_cout: "CC-PROD-LYO", libelle: "Production Lyon", site: "LYO", responsable: "Camille Roux" },
  { centre_cout: "CC-PROD-NAN", libelle: "Production Nantes", site: "NAN", responsable: "Nicolas Perrin" },
  { centre_cout: "CC-LOG-LIL", libelle: "Logistique Lille", site: "LIL", responsable: "Sarah Benali" },
  { centre_cout: "CC-CDG-SIE", libelle: "Contrôle de gestion", site: "SIE", responsable: "Julien Marchand" },
  { centre_cout: "CC-COM-SIE", libelle: "Commercial siège", site: "SIE", responsable: "Inès Faure" },
  { centre_cout: "CC-RH-SIE", libelle: "Ressources humaines", site: "SIE", responsable: "Pauline Girard" },
];

const PRODUITS = [
  { produit: "P-USI-01", libelle: "Arbre usiné A12", famille_produit: "Pièces usinées", unite: "pièce", prix: 86, matiere: 31, mo: 18, indirect: 9 },
  { produit: "P-USI-02", libelle: "Bride usinée B7", famille_produit: "Pièces usinées", unite: "pièce", prix: 54, matiere: 19, mo: 12, indirect: 6 },
  { produit: "P-SOU-01", libelle: "Châssis mécano-soudé C3", famille_produit: "Ensembles soudés", unite: "ensemble", prix: 420, matiere: 168, mo: 92, indirect: 41 },
  { produit: "P-SOU-02", libelle: "Carter soudé D9", famille_produit: "Ensembles soudés", unite: "ensemble", prix: 265, matiere: 101, mo: 58, indirect: 27 },
  { produit: "P-MNT-01", libelle: "Kit maintenance M1", famille_produit: "Maintenance", unite: "kit", prix: 148, matiere: 62, mo: 28, indirect: 11 },
];

const COMPTES = [
  { compte: "101000", libelle: "Capital social", classe: "1", nature: "Bilan", rubrique: "Capitaux propres" },
  { compte: "164000", libelle: "Emprunts", classe: "1", nature: "Bilan", rubrique: "Dettes financières" },
  { compte: "215400", libelle: "Matériel industriel", classe: "2", nature: "Bilan", rubrique: "Immobilisations" },
  { compte: "218300", libelle: "Matériel informatique", classe: "2", nature: "Bilan", rubrique: "Immobilisations" },
  { compte: "281540", libelle: "Amort. matériel industriel", classe: "2", nature: "Bilan", rubrique: "Amortissements" },
  { compte: "401000", libelle: "Fournisseurs", classe: "4", nature: "Bilan", rubrique: "Fournisseurs" },
  { compte: "411000", libelle: "Clients", classe: "4", nature: "Bilan", rubrique: "Clients" },
  { compte: "421000", libelle: "Personnel - rémunérations dues", classe: "4", nature: "Bilan", rubrique: "Personnel" },
  { compte: "431000", libelle: "Sécurité sociale", classe: "4", nature: "Bilan", rubrique: "Organismes sociaux" },
  { compte: "445660", libelle: "TVA déductible", classe: "4", nature: "Bilan", rubrique: "TVA" },
  { compte: "445710", libelle: "TVA collectée", classe: "4", nature: "Bilan", rubrique: "TVA" },
  { compte: "512000", libelle: "Banque", classe: "5", nature: "Bilan", rubrique: "Trésorerie" },
  { compte: "601000", libelle: "Achats de matières", classe: "6", nature: "Résultat", rubrique: "Achats" },
  { compte: "613200", libelle: "Locations immobilières", classe: "6", nature: "Résultat", rubrique: "Charges externes" },
  { compte: "641000", libelle: "Rémunérations du personnel", classe: "6", nature: "Résultat", rubrique: "Personnel" },
  { compte: "645000", libelle: "Charges de sécurité sociale", classe: "6", nature: "Résultat", rubrique: "Personnel" },
  { compte: "681120", libelle: "Dotations aux amortissements", classe: "6", nature: "Résultat", rubrique: "Amortissements" },
  { compte: "701000", libelle: "Ventes de produits finis", classe: "7", nature: "Résultat", rubrique: "Chiffre d'affaires" },
];

const EMPLOYEES = [
  { matricule: "H001", nom: "Martin", prenom: "Léa", site: "SIE", service: "Contrôle de gestion", poste: "Contrôleuse de gestion", contrat: "CDI", etp: 1, brut: 3450 },
  { matricule: "H002", nom: "Bernard", prenom: "Hugo", site: "SIE", service: "Contrôle de gestion", poste: "Analyste reporting", contrat: "CDI", etp: 1, brut: 2980 },
  { matricule: "H003", nom: "Petit", prenom: "Nora", site: "SIE", service: "Finance", poste: "Comptable fournisseurs", contrat: "CDI", etp: 0.8, brut: 2460 },
  { matricule: "H004", nom: "Robert", prenom: "Yanis", site: "LYO", service: "Production", poste: "Chef d'équipe usinage", contrat: "CDI", etp: 1, brut: 2720 },
  { matricule: "H005", nom: "Richard", prenom: "Maya", site: "LYO", service: "Production", poste: "Opératrice CN", contrat: "CDI", etp: 1, brut: 2280 },
  { matricule: "H006", nom: "Durand", prenom: "Louis", site: "LYO", service: "Production", poste: "Soudeur", contrat: "CDD", etp: 1, brut: 2190 },
  { matricule: "H007", nom: "Moreau", prenom: "Chloé", site: "NAN", service: "Production", poste: "Technicienne méthodes", contrat: "CDI", etp: 1, brut: 2610 },
  { matricule: "H008", nom: "Simon", prenom: "Adam", site: "NAN", service: "Production", poste: "Opérateur assemblage", contrat: "CDI", etp: 1, brut: 2210 },
  { matricule: "H009", nom: "Laurent", prenom: "Lina", site: "NAN", service: "Qualité", poste: "Contrôleuse qualité", contrat: "CDI", etp: 1, brut: 2490 },
  { matricule: "H010", nom: "Michel", prenom: "Noah", site: "LIL", service: "Logistique", poste: "Magasinier", contrat: "CDI", etp: 1, brut: 2140 },
  { matricule: "H011", nom: "Garcia", prenom: "Emma", site: "LIL", service: "Logistique", poste: "Responsable entrepôt", contrat: "CDI", etp: 1, brut: 2890 },
  { matricule: "H012", nom: "David", prenom: "Tom", site: "SIE", service: "Commercial", poste: "Chargé d'affaires", contrat: "CDI", etp: 1, brut: 3120 },
  { matricule: "H013", nom: "Bertrand", prenom: "Alice", site: "SIE", service: "RH", poste: "Gestionnaire paie", contrat: "CDI", etp: 0.9, brut: 2680 },
  { matricule: "H014", nom: "Roux", prenom: "Enzo", site: "LYO", service: "Maintenance", poste: "Apprenti maintenance", contrat: "Apprentissage", etp: 1, brut: 1280 },
  { matricule: "H015", nom: "Vincent", prenom: "Jade", site: "SIE", service: "Audit interne", poste: "Auditrice interne", contrat: "CDI", etp: 1, brut: 3310 },
  { matricule: "H016", nom: "Fournier", prenom: "Mehdi", site: "NAN", service: "Production", poste: "Régleur", contrat: "CDI", etp: 1, brut: 2380 },
];

const MONTHS_FR = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];
const DAYS_FR = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

function mulberry32(seed: number) {
  return function rand() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20252026);

function money(value: number) {
  return value.toFixed(2).replace(".", ",");
}

function csvEscape(value: string | number) {
  const text = String(value);
  if (/[;"\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function writeCsv(fileName: string, headers: string[], rows: Row[]) {
  const lines = [headers.join(";"), ...rows.map((row) => row.map(csvEscape).join(";"))];
  fs.writeFileSync(path.join(OUT_DIR, fileName), `\uFEFF${lines.join("\r\n")}\r\n`, "utf8");
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function isoDate(year: number, month: number, day: number) {
  return `${year}-${pad(month)}-${pad(day)}`;
}

function lastDay(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function isoWeek(date: Date) {
  const tmp = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  return Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

function accountLabel(compte: string) {
  return COMPTES.find((item) => item.compte === compte)?.libelle || compte;
}

function buildDimTemps(): Row[] {
  const rows: Row[] = [];
  for (const year of [2025, 2026]) {
    for (let month = 1; month <= 12; month += 1) {
      for (let day = 1; day <= lastDay(year, month); day += 1) {
        const date = new Date(Date.UTC(year, month - 1, day));
        const weekday = date.getUTCDay();
        rows.push([
          isoDate(year, month, day),
          year,
          Math.ceil(month / 3),
          month,
          MONTHS_FR[month - 1],
          `${year}-${pad(month)}`,
          isoWeek(date),
          DAYS_FR[weekday],
          weekday === 0 || weekday === 6 ? "Oui" : "Non",
        ]);
      }
    }
  }
  return rows;
}

function buildRevenus(): { rows: Row[]; monthlyCa: Map<string, number> } {
  const rows: Row[] = [];
  const monthlyCa = new Map<string, number>();
  const sites = ["LYO", "NAN"];
  for (const year of [2025, 2026]) {
    for (let month = 1; month <= 12; month += 1) {
      const periode = `${year}-${pad(month)}`;
      let monthCa = 0;
      for (const site of sites) {
        for (const produit of PRODUITS) {
          const season = 1 + 0.08 * Math.sin((month / 12) * Math.PI * 2);
          const growth = year === 2026 ? 1.06 : 1;
          const siteFactor = site === "LYO" ? 1.12 : 0.9;
          const qty = Math.max(8, Math.round((40 + rand() * 55) * season * growth * siteFactor));
          const ca = round2(qty * produit.prix * (0.98 + rand() * 0.04));
          const mat = round2(qty * produit.matiere * (0.97 + rand() * 0.06));
          const mo = round2(qty * produit.mo * (0.98 + rand() * 0.04));
          const indirect = round2(qty * produit.indirect * (0.98 + rand() * 0.05));
          const marge = round2(ca - mat - mo - indirect);
          const taux = ca ? round2((marge / ca) * 100) : 0;
          monthCa += ca;
          rows.push([
            COMPANY,
            year,
            month,
            periode,
            site,
            produit.famille_produit,
            produit.produit,
            produit.libelle,
            qty,
            money(ca),
            money(mat),
            money(mo),
            money(indirect),
            money(marge),
            money(taux),
            NOTICE,
          ]);
        }
      }
      monthlyCa.set(periode, round2(monthCa));
    }
  }
  return { rows, monthlyCa };
}

function buildPersonnel(): { rows: Row[]; monthlyCost: Map<string, number> } {
  const rows: Row[] = [];
  const monthlyCost = new Map<string, number>();
  for (const year of [2025, 2026]) {
    for (let month = 1; month <= 12; month += 1) {
      const periode = `${year}-${pad(month)}`;
      let total = 0;
      for (const person of EMPLOYEES) {
        const raise = year === 2026 ? 1.025 : 1;
        const brut = round2(person.brut * person.etp * raise);
        const charges = round2(brut * 0.42);
        const cout = round2(brut + charges);
        total += cout;
        rows.push([
          COMPANY,
          year,
          month,
          periode,
          person.matricule,
          person.nom,
          person.prenom,
          person.site,
          person.service,
          person.poste,
          person.contrat,
          money(person.etp),
          money(brut),
          money(charges),
          money(cout),
          NOTICE,
        ]);
      }
      monthlyCost.set(periode, round2(total));
    }
  }
  return { rows, monthlyCost };
}

function buildCapex(): Row[] {
  const items = [
    ["CAP-2501", "Centre d'usinage 5 axes", "LYO", "Machine", "2025-01-18", "2025-04-12", 286000, 8, "En service"],
    ["CAP-2502", "Robot de soudage", "NAN", "Machine", "2025-02-03", "2025-06-20", 174500, 7, "En service"],
    ["CAP-2503", "Serveur de reporting", "SIE", "Informatique", "2025-03-11", "2025-03-28", 18600, 3, "En service"],
    ["CAP-2504", "Extension quai Lille", "LIL", "Bâtiment", "2025-04-07", "2025-11-15", 212000, 20, "En service"],
    ["CAP-2505", "Chariot élévateur", "LIL", "Véhicule", "2025-05-22", "2025-07-01", 32800, 5, "En service"],
    ["CAP-2506", "Ligne de contrôle vision", "LYO", "Machine", "2025-08-14", "2025-12-02", 96500, 6, "En service"],
    ["CAP-2601", "Mise à niveau Power BI passerelle", "SIE", "Informatique", "2026-01-09", "2026-02-16", 12400, 3, "En service"],
    ["CAP-2602", "Presse plieuse Nantes", "NAN", "Machine", "2026-02-20", "2026-07-08", 158000, 8, "En service"],
    ["CAP-2603", "Rénovation vestiaires Lyon", "LYO", "Bâtiment", "2026-03-04", "", 74000, 15, "En cours"],
    ["CAP-2604", "Véhicule utilitaire Lille", "LIL", "Véhicule", "2026-05-18", "2026-06-30", 27600, 5, "En service"],
    ["CAP-2605", "Cellule robotisée Lyon", "LYO", "Machine", "2026-09-01", "", 241000, 8, "Reporté"],
  ] as const;
  return items.map((item) => {
    const montant = item[6];
    const duree = item[7];
    return [
      COMPANY,
      item[0],
      item[1],
      item[2],
      item[3],
      item[4],
      item[5],
      money(montant),
      duree,
      money(round2(montant / duree)),
      item[8],
      NOTICE,
    ];
  });
}

function annuityBalance(principal: number, monthlyRate: number, payment: number, monthsPaid: number) {
  let balance = principal;
  for (let i = 0; i < monthsPaid; i += 1) {
    const interest = balance * monthlyRate;
    balance = Math.max(0, balance + interest - payment);
  }
  return round2(balance);
}

function yearInterest(principal: number, monthlyRate: number, payment: number, yearStart: number, yearEnd: number) {
  let balance = principal;
  let interestSum = 0;
  for (let i = 0; i < yearEnd; i += 1) {
    const interest = balance * monthlyRate;
    if (i >= yearStart && i < yearEnd) interestSum += interest;
    balance = Math.max(0, balance + interest - payment);
  }
  return round2(interestSum);
}

function buildIfrs16(): Row[] {
  const contracts = [
    { id: "LSE-01", bien: "Atelier Lyon nord", site: "LYO", bailleur: "SCI Rhône Ateliers", debut: "2023-01-01", fin: "2030-12-31", duree: 96, loyer: 18500, taux: 0.042 },
    { id: "LSE-02", bien: "Usine Nantes", site: "NAN", bailleur: "Nantes Parc Industriel", debut: "2022-07-01", fin: "2031-06-30", duree: 108, loyer: 16200, taux: 0.039 },
    { id: "LSE-03", bien: "Entrepôt Lille", site: "LIL", bailleur: "Logistique Hauts-de-France", debut: "2024-04-01", fin: "2029-03-31", duree: 60, loyer: 9800, taux: 0.045 },
    { id: "LSE-04", bien: "Flotte véhicules commerciaux", site: "SIE", bailleur: "Lease Auto Entreprises", debut: "2025-01-01", fin: "2028-12-31", duree: 48, loyer: 2460, taux: 0.051 },
    { id: "LSE-05", bien: "Photocopieurs et traceurs", site: "SIE", bailleur: "Bureau Lease France", debut: "2024-10-01", fin: "2027-09-30", duree: 36, loyer: 420, taux: 0.048 },
  ];

  return contracts.map((item) => {
    const monthlyRate = item.taux / 12;
    const pv = round2(item.loyer * ((1 - Math.pow(1 + monthlyRate, -item.duree)) / monthlyRate));
    const start = new Date(`${item.debut}T00:00:00Z`);
    const monthsTo2025 = Math.max(0, (2025 - start.getUTCFullYear()) * 12 + (0 - start.getUTCMonth()));
    const monthsTo2026 = monthsTo2025 + 12;
    const monthsTo2027 = monthsTo2026 + 12;
    const dette2025 = annuityBalance(pv, monthlyRate, item.loyer, Math.min(item.duree, monthsTo2026));
    const dette2026 = annuityBalance(pv, monthlyRate, item.loyer, Math.min(item.duree, monthsTo2027));
    const amortYear = round2(pv / (item.duree / 12));
    const active2025 = start.getUTCFullYear() < 2026 ? amortYear : 0;
    const active2026 = start.getUTCFullYear() < 2027 && new Date(`${item.fin}T00:00:00Z`) >= new Date("2026-01-01T00:00:00Z") ? amortYear : 0;
    return [
      COMPANY,
      item.id,
      item.bien,
      item.site,
      item.bailleur,
      item.debut,
      item.fin,
      item.duree,
      money(item.loyer),
      money(item.taux * 100),
      money(pv),
      money(pv),
      money(dette2025),
      money(dette2026),
      money(active2025),
      money(active2026),
      money(yearInterest(pv, monthlyRate, item.loyer, monthsTo2025, Math.min(item.duree, monthsTo2026))),
      money(yearInterest(pv, monthlyRate, item.loyer, monthsTo2026, Math.min(item.duree, monthsTo2027))),
      NOTICE,
    ];
  });
}

function pushEntry(
  rows: Row[],
  year: number,
  month: number,
  day: number,
  journal: string,
  piece: string,
  compte: string,
  libelle: string,
  debit: number,
  credit: number,
  centre: string,
  site: string,
) {
  rows.push([
    COMPANY,
    year,
    `${year}-${pad(month)}`,
    isoDate(year, month, day),
    journal,
    piece,
    compte,
    accountLabel(compte),
    libelle,
    debit ? money(debit) : "",
    credit ? money(credit) : "",
    centre,
    site,
    "EUR",
    NOTICE,
  ]);
}

function buildGrandLivre(monthlyCa: Map<string, number>, monthlyCost: Map<string, number>): Row[] {
  const rows: Row[] = [];
  let seq = 1;
  for (const year of [2025, 2026]) {
    for (let month = 1; month <= 12; month += 1) {
      const periode = `${year}-${pad(month)}`;
      const day = Math.min(28, lastDay(year, month));
      const ca = monthlyCa.get(periode) || 0;
      const tvaCa = round2(ca * 0.2);
      const ttcCa = round2(ca + tvaCa);
      const pieceVe = `VE-${year}${pad(month)}-${pad(seq++)}`;
      pushEntry(rows, year, month, day, "VE", pieceVe, "411000", `Ventes ${periode}`, ttcCa, 0, "CC-COM-SIE", "SIE");
      pushEntry(rows, year, month, day, "VE", pieceVe, "701000", `Ventes ${periode}`, 0, ca, "CC-COM-SIE", "SIE");
      pushEntry(rows, year, month, day, "VE", pieceVe, "445710", `TVA collectée ${periode}`, 0, tvaCa, "CC-COM-SIE", "SIE");

      const achats = round2(ca * 0.38);
      const tvaAc = round2(achats * 0.2);
      const ttcAc = round2(achats + tvaAc);
      const pieceAc = `AC-${year}${pad(month)}-${pad(seq++)}`;
      pushEntry(rows, year, month, 12, "AC", pieceAc, "601000", `Achats matières ${periode}`, achats, 0, "CC-PROD-LYO", "LYO");
      pushEntry(rows, year, month, 12, "AC", pieceAc, "445660", `TVA déductible ${periode}`, tvaAc, 0, "CC-PROD-LYO", "LYO");
      pushEntry(rows, year, month, 12, "AC", pieceAc, "401000", `Achats matières ${periode}`, 0, ttcAc, "CC-PROD-LYO", "LYO");

      const personnel = monthlyCost.get(periode) || 0;
      const brut = round2(personnel / 1.42);
      const charges = round2(personnel - brut);
      const piecePa = `PA-${year}${pad(month)}-${pad(seq++)}`;
      pushEntry(rows, year, month, day, "PA", piecePa, "641000", `Paie ${periode}`, brut, 0, "CC-RH-SIE", "SIE");
      pushEntry(rows, year, month, day, "PA", piecePa, "645000", `Charges sociales ${periode}`, charges, 0, "CC-RH-SIE", "SIE");
      pushEntry(rows, year, month, day, "PA", piecePa, "421000", `Net à payer ${periode}`, 0, brut, "CC-RH-SIE", "SIE");
      pushEntry(rows, year, month, day, "PA", piecePa, "431000", `Organismes sociaux ${periode}`, 0, charges, "CC-RH-SIE", "SIE");

      const loyer = 18500 + 16200 + 9800;
      const pieceOd = `OD-${year}${pad(month)}-${pad(seq++)}`;
      pushEntry(rows, year, month, 5, "OD", pieceOd, "613200", `Loyers ${periode}`, loyer, 0, "CC-CDG-SIE", "SIE");
      pushEntry(rows, year, month, 5, "OD", pieceOd, "401000", `Loyers ${periode}`, 0, loyer, "CC-CDG-SIE", "SIE");

      const amort = round2((286000 / 8 + 174500 / 7 + 18600 / 3 + 212000 / 20) / 12);
      const pieceAm = `OD-${year}${pad(month)}-${pad(seq++)}`;
      pushEntry(rows, year, month, day, "OD", pieceAm, "681120", `Amortissements ${periode}`, amort, 0, "CC-CDG-SIE", "SIE");
      pushEntry(rows, year, month, day, "OD", pieceAm, "281540", `Amortissements ${periode}`, 0, amort, "CC-CDG-SIE", "SIE");

      const pieceBq = `BQ-${year}${pad(month)}-${pad(seq++)}`;
      const encaissement = round2(ttcCa * 0.92);
      pushEntry(rows, year, month, day, "BQ", pieceBq, "512000", `Encaissements clients ${periode}`, encaissement, 0, "CC-COM-SIE", "SIE");
      pushEntry(rows, year, month, day, "BQ", pieceBq, "411000", `Encaissements clients ${periode}`, 0, encaissement, "CC-COM-SIE", "SIE");
    }
  }
  return rows;
}

function dosTime(date: Date) {
  return ((date.getHours() & 0x1f) << 11) | ((date.getMinutes() & 0x3f) << 5) | ((Math.floor(date.getSeconds() / 2) & 0x1f));
}

function dosDate(date: Date) {
  return (((date.getFullYear() - 1980) & 0x7f) << 9) | (((date.getMonth() + 1) & 0xf) << 5) | (date.getDate() & 0x1f);
}

function writeZip(zipPath: string, files: string[]) {
  const now = new Date();
  const chunks: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const fileName of files) {
    const data = fs.readFileSync(path.join(OUT_DIR, fileName));
    const name = Buffer.from(fileName, "utf8");
    const crc = crc32(data) >>> 0;
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt16LE(dosTime(now), 10);
    local.writeUInt16LE(dosDate(now), 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    chunks.push(local, name, data);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(dosTime(now), 12);
    central.writeUInt16LE(dosDate(now), 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, name);
    offset += local.length + name.length + data.length;
  }
  const centralSize = centrals.reduce((sum, item) => sum + item.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  fs.writeFileSync(zipPath, Buffer.concat([...chunks, ...centrals, end]));
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const revenus = buildRevenus();
  const personnel = buildPersonnel();
  const files: Array<{ name: string; headers: string[]; rows: Row[] }> = [
    {
      name: "hyperysco-grand-livre-2025-2026.csv",
      headers: [
        "societe",
        "exercice",
        "periode",
        "date_ecriture",
        "journal",
        "piece",
        "compte",
        "libelle_compte",
        "libelle_ecriture",
        "debit",
        "credit",
        "centre_cout",
        "site",
        "devise",
        "mention_pedagogique",
      ],
      rows: buildGrandLivre(revenus.monthlyCa, personnel.monthlyCost),
    },
    {
      name: "hyperysco-revenus-marges-2025-2026.csv",
      headers: [
        "societe",
        "annee",
        "mois",
        "periode",
        "site",
        "famille_produit",
        "produit",
        "libelle_produit",
        "quantite",
        "ca_ht",
        "cout_matieres",
        "cout_main_oeuvre",
        "cout_indirect",
        "marge_brute",
        "taux_marge",
        "mention_pedagogique",
      ],
      rows: revenus.rows,
    },
    {
      name: "hyperysco-personnel-2025-2026.csv",
      headers: [
        "societe",
        "annee",
        "mois",
        "periode",
        "matricule",
        "nom",
        "prenom",
        "site",
        "service",
        "poste",
        "contrat",
        "etp",
        "salaire_brut",
        "charges_patronales",
        "cout_total",
        "mention_pedagogique",
      ],
      rows: personnel.rows,
    },
    {
      name: "hyperysco-capex-2025-2026.csv",
      headers: [
        "societe",
        "id_projet",
        "libelle",
        "site",
        "categorie",
        "date_commande",
        "date_mise_en_service",
        "montant_ht",
        "duree_amort_ans",
        "amort_annuel",
        "statut",
        "mention_pedagogique",
      ],
      rows: buildCapex(),
    },
    {
      name: "hyperysco-ifrs16-2025-2026.csv",
      headers: [
        "societe",
        "id_contrat",
        "bien",
        "site",
        "bailleur",
        "date_debut",
        "date_fin",
        "duree_mois",
        "loyer_mensuel",
        "taux_actualisation",
        "droit_utilisation_initial",
        "dette_initiale",
        "dette_fin_2025",
        "dette_fin_2026",
        "amort_2025",
        "amort_2026",
        "interets_2025",
        "interets_2026",
        "mention_pedagogique",
      ],
      rows: buildIfrs16(),
    },
    {
      name: "hyperysco-dim-temps.csv",
      headers: ["date", "annee", "trimestre", "mois", "nom_mois", "periode", "semaine", "jour_semaine", "est_weekend"],
      rows: buildDimTemps(),
    },
    {
      name: "hyperysco-dim-comptes.csv",
      headers: ["compte", "libelle", "classe", "nature", "rubrique"],
      rows: COMPTES.map((item) => [item.compte, item.libelle, item.classe, item.nature, item.rubrique]),
    },
    {
      name: "hyperysco-dim-centres-cout.csv",
      headers: ["centre_cout", "libelle", "site", "responsable"],
      rows: CENTRES.map((item) => [item.centre_cout, item.libelle, item.site, item.responsable]),
    },
    {
      name: "hyperysco-dim-produits.csv",
      headers: ["produit", "libelle", "famille_produit", "unite"],
      rows: PRODUITS.map((item) => [item.produit, item.libelle, item.famille_produit, item.unite]),
    },
    {
      name: "hyperysco-dim-sites.csv",
      headers: ["site", "nom", "ville", "region", "activite"],
      rows: SITES.map((item) => [item.site, item.nom, item.ville, item.region, item.activite]),
    },
  ];

  for (const file of files) writeCsv(file.name, file.headers, file.rows);

  const readme = [
    "Hyperysco Industrie SAS — jeux de données pédagogiques 2025-2026",
    "",
    "Ces fichiers sont fictifs. Ils servent uniquement à s'entraîner (Excel, Power Query, Power BI, contrôle de gestion).",
    "Ils ne représentent pas les livres réels d'une entreprise.",
    "",
    "Format : CSV UTF-8 avec BOM, séparateur point-virgule, décimales à virgule.",
    "",
    ...files.map((file) => `- ${file.name}`),
    `- ${ZIP_NAME}`,
    "",
  ].join("\r\n");
  fs.writeFileSync(path.join(OUT_DIR, "LISEZMOI.txt"), `\uFEFF${readme}`, "utf8");

  writeZip(
    path.join(OUT_DIR, ZIP_NAME),
    [...files.map((file) => file.name), "LISEZMOI.txt"],
  );

  console.log(`Jeux pédagogiques écrits dans ${OUT_DIR}`);
  for (const file of files) console.log(`- ${file.name} (${file.rows.length} lignes)`);
  console.log(`- ${ZIP_NAME}`);
}

main();
