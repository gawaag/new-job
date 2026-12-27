import type { ResumeData } from "./types";

export const ORIGINAL_TEXT_BLOCK_TITLE = "Texte d'origine";

function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function mappedBlob(resume: ResumeData) {
  const parts = [
    resume.identite.prenom,
    resume.identite.nom,
    resume.identite.titre_poste,
    resume.identite.accroche,
    resume.identite.age,
    resume.identite.date_naissance,
    resume.identite.permis,
    resume.identite.nationalite,
    ...Object.values(resume.contact),
    ...resume.experiences.flatMap((item) => [
      item.poste,
      item.entreprise,
      item.secteur,
      item.type_contrat,
      item.ville,
      item.date_debut_mois,
      item.date_debut_annee,
      item.date_fin_mois,
      item.date_fin_annee,
      ...item.missions,
      ...item.resultats,
    ]),
    ...resume.formations.flatMap((item) => [
      item.diplome,
      item.etablissement,
      item.ville,
      item.date_debut_annee,
      item.date_fin_annee,
      item.mention_ou_details,
    ]),
    ...resume.competences.flatMap((item) => [item.nom, item.categorie, item.niveau]),
    ...resume.langues.flatMap((item) => [item.langue, item.niveau]),
    ...resume.certifications,
    ...resume.atouts,
    ...resume.centres_interet,
    ...resume.projets.flatMap((item) => [item.nom, item.description]),
    ...resume.references.flatMap((item) => [item.nom, item.poste, item.contact]),
    ...resume.blocs_custom.flatMap((item) => [item.titre, item.contenu]),
  ];
  return fold(parts.filter(Boolean).join(" "));
}

function lineCovered(line: string, mapped: string) {
  const folded = fold(line);
  if (!folded) return true;
  if (mapped.includes(folded)) return true;
  const tokens = folded.split(" ").filter((token) => token.length > 2);
  if (!tokens.length) return mapped.includes(folded);
  const hits = tokens.filter((token) => mapped.includes(token)).length;
  return hits / tokens.length >= 0.82;
}

export function leftoverOriginalText(rawText: string, resume: ResumeData) {
  const mapped = mappedBlob(resume);
  const leftover: string[] = [];
  for (const line of rawText.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (leftover.length && leftover[leftover.length - 1] !== "") leftover.push("");
      continue;
    }
    if (lineCovered(trimmed, mapped)) continue;
    leftover.push(trimmed);
  }
  return leftover.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function preserveOriginalWriting(resume: ResumeData, rawText: string): ResumeData {
  const original = rawText.replace(/\u0000/g, "").trim();
  const next: ResumeData = {
    ...resume,
    raw_text: original || resume.raw_text,
    blocs_custom: resume.blocs_custom.filter((block) => block.titre !== ORIGINAL_TEXT_BLOCK_TITLE),
  };
  const leftover = leftoverOriginalText(original || next.raw_text, next);
  if (!leftover) return next;
  return {
    ...next,
    blocs_custom: [...next.blocs_custom, { titre: ORIGINAL_TEXT_BLOCK_TITLE, contenu: leftover }],
  };
}
