import { ollamaAvailable, ollamaGenerate } from "./ollama";
import { fromStructuredCv, normalizeCv, toStructuredCv } from "./cv-schema";
import type { CvData, StructuredCv } from "./types";

function appearsInSource(value: string, raw: string) {
  const needle = value.trim().toLowerCase();
  if (!needle) return true;
  return raw.toLowerCase().includes(needle.slice(0, Math.min(needle.length, 24)));
}

function keepKnownFacts(candidate: StructuredCv, source: CvData) {
  const raw = source.raw_text || "";
  const safe = toStructuredCv(source);
  const pick = (value: string, fallback: string) => (appearsInSource(value, raw) ? value : fallback);
  return {
    photo: source.photo,
    nom: pick(candidate.nom || "", safe.nom),
    prenom: pick(candidate.prenom || "", safe.prenom),
    titre: pick(candidate.titre || "", safe.titre),
    contact: {
      telephone: pick(candidate.contact?.telephone || "", safe.contact.telephone),
      email: pick(candidate.contact?.email || "", safe.contact.email),
      ville: pick(candidate.contact?.ville || "", safe.contact.ville),
      linkedin: pick(candidate.contact?.linkedin || "", safe.contact.linkedin),
    },
    profil: pick(candidate.profil || "", safe.profil),
    experiences: safe.experiences,
    formations: safe.formations,
    competences: safe.competences,
    certifications: safe.certifications,
    langues: safe.langues,
    atouts: safe.atouts,
    centres_interet: safe.centres_interet,
  } satisfies StructuredCv;
}

export async function maybePolishCv(cv: CvData) {
  const source = normalizeCv(cv);
  if (process.env.OLLAMA_POLISH !== "1") return source;
  if (!(await ollamaAvailable())) return source;
  try {
    const prompt = `Tu normalises un CV en JSON strict. N'invente aucun fait.
Réponds uniquement avec le JSON, sans markdown.
Schéma:
{"photo":null,"nom":"","prenom":"","titre":"","contact":{"telephone":"","email":"","ville":"","linkedin":""},"profil":"","experiences":[{"poste":"","entreprise":"","ville":"","date_debut":"","date_fin":"","missions":[]}],"formations":[{"diplome":"","etablissement":"","ville":"","annee":""}],"competences":[],"certifications":[],"langues":[],"atouts":[],"centres_interet":[]}

Texte du CV:
${source.raw_text.slice(0, 8000)}`;
    const raw = await ollamaGenerate(prompt);
    const jsonText = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(jsonText) as StructuredCv;
    return fromStructuredCv(keepKnownFacts(parsed, source), source);
  } catch {
    return source;
  }
}
