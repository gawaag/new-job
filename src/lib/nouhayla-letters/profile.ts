import type { ResumeData } from "@/lib/types";

function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function isNouhaylaChebaibiProfile(resume?: ResumeData | null, profileName = "") {
  const identity = fold(
    [resume?.identite.prenom, resume?.identite.nom, profileName, resume?.identite.titre_poste, resume?.contact.email]
      .filter(Boolean)
      .join(" "),
  );
  if (identity.includes("nouhayla") && identity.includes("chebaibi")) return true;
  const raw = fold(resume?.raw_text || "");
  return raw.includes("nouhayla") && raw.includes("chebaibi");
}
