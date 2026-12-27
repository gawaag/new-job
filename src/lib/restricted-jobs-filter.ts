import type { Job } from "@/lib/types";

export const RESTRICTED_EMPLOYERS = [
  "armee de l'air",
  "armee de terre",
  "marine nationale",
  "ministere des armees",
  "dga",
  "direction generale de l'armement",
  "commissariat des armees",
  "gendarmerie",
  "police nationale",
  "ministere de l'interieur",
  "ministere de la justice",
  "affaires etrangeres",
  "dgse",
  "dgsi",
  "anssi",
  "sgdsn",
  "dgfip",
  "finances publiques",
  "douanes",
  "tracfin",
  "cour des comptes",
  "chambre regionale des comptes",
  "assemblee nationale",
  "senat",
  "conseil d'etat",
  "naval group",
  "mbda",
  "knds",
  "nexter",
  "arquus",
  "technicatome",
  "cea dam",
  "eurenco",
  "economat des armees",
  "service d'infrastructure de la defense",
] as const;

export const RESTRICTED_KEYWORDS = [
  "nationalite francaise",
  "ressortissant francais",
  "citoyennete francaise",
  "ressortissant ue",
  "union europeenne obligatoire",
  "habilitation defense",
  "habilitation secret",
  "secret defense",
  "tres secret",
  "confidentiel defense",
  "habilitable",
  "zone a regime restrictif",
  "zrr",
  "officier sous contrat",
  "civil de la defense",
  "commissaire des armees",
  "titulaire de la fonction publique",
  "voie statutaire",
  "mutation ou detachement uniquement",
  "fonctionnaire uniquement",
] as const;

export function normalizeRestrictedText(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[’`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

type RestrictedJobInput = Pick<Job, "title" | "company" | "description">;

export function isRestrictedJob(job: RestrictedJobInput): { restricted: boolean; reason?: string } {
  const company = normalizeRestrictedText(job.company || "");
  const titleAndDescription = normalizeRestrictedText(`${job.title || ""} ${job.description || ""}`);

  if (RESTRICTED_EMPLOYERS.some((employer) => company.includes(employer))) {
    return { restricted: true, reason: "Recruteur Défense/État" };
  }

  const keyword = RESTRICTED_KEYWORDS.find((item) => titleAndDescription.includes(item));
  if (keyword) {
    return { restricted: true, reason: `Mot-clé : ${keyword}` };
  }

  return { restricted: false };
}
