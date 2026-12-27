import type { ResumeData } from "./types";

const SKILL_OR_CERT_WORDS = new Set(
  [
    "excel",
    "expert",
    "specialist",
    "specialiste",
    "microsoft",
    "office",
    "mos",
    "power",
    "bi",
    "query",
    "pivot",
    "sap",
    "fico",
    "sql",
    "mysql",
    "python",
    "vba",
    "dax",
    "tableau",
    "sage",
    "cegid",
    "oracle",
    "anaplan",
    "copilot",
    "powerpoint",
    "word",
    "teams",
    "outlook",
    "certification",
    "certifications",
    "certified",
    "certifie",
    "certifiee",
    "formation",
    "formations",
    "competence",
    "competences",
    "skill",
    "skills",
    "langue",
    "langues",
    "anglais",
    "francais",
    "espagnol",
    "pack",
    "avance",
    "avancee",
    "notions",
    "courant",
    "bilingue",
    "fondamentals",
    "fundamentals",
    "platform",
    "automate",
    "apps",
    "learn",
  ].map((word) => word),
);

const JOB_OR_SECTION_WORDS =
  /\b(controleur|controleuse|controller|analyste|assistant|manager|consultant|ingenieur|technicien|comptable|profil|experience|experiences|diplome|diplomes|contact|coordonnees|education|atouts|loisirs)\b/;

function compact(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function fold(value: string) {
  return compact(value)
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function prettyNameToken(token: string) {
  const text = compact(token);
  if (!text) return "";
  if (text === text.toUpperCase() && text.length > 1) {
    return text[0] + text.slice(1).toLowerCase();
  }
  return text[0].toUpperCase() + text.slice(1);
}

export function prettyPersonName(value: string) {
  return compact(value)
    .split(" ")
    .filter(Boolean)
    .map(prettyNameToken)
    .join(" ");
}

export function splitPersonName(name: string) {
  const parts = prettyPersonName(name).split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { prenom: "", nom: "" };
  if (parts.length === 1) return { prenom: parts[0], nom: "" };
  return { prenom: parts[0], nom: parts.slice(1).join(" ") };
}

function nameTokens(value: string) {
  return fold(value).split(" ").filter(Boolean);
}

export function looksLikeSkillOrCertName(value: string, blocked: string[] = []) {
  const folded = fold(value);
  if (!folded) return false;
  if (blocked.some((item) => fold(item) === folded || fold(item).includes(folded))) return true;
  const tokens = nameTokens(value);
  if (!tokens.length) return false;
  if (tokens.some((token) => SKILL_OR_CERT_WORDS.has(token))) return true;
  if (/\b(mo|pl)\s*\d{3}\b/.test(folded)) return true;
  return false;
}

export function looksLikePersonName(value: string, blocked: string[] = []) {
  const text = compact(value).replace(/\d+/g, "").trim();
  if (!text || text.length < 3 || text.length > 60) return false;
  if (looksLikeSkillOrCertName(text, blocked)) return false;
  if (JOB_OR_SECTION_WORDS.test(fold(text))) return false;
  if (/[@:/\\]|https?:/i.test(text)) return false;
  const tokens = text.split(/\s+/).filter(Boolean);
  if (tokens.length < 2 || tokens.length > 4) return false;
  return tokens.every((token) => /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’-]*$/.test(token));
}

function stripNameDigits(value: string, rawText = "") {
  const text = compact(value);
  if (!/\d/.test(text)) return text;
  const stripped = compact(text.replace(/\d+/g, " "));
  if (!stripped) return "";
  if (!rawText) return stripped;
  return fold(rawText).includes(fold(stripped)) ? stripped : stripped;
}

export function nameFromEmail(email: string) {
  const local = compact(email).split("@")[0] || "";
  if (!local) return "";
  const parts = local
    .replace(/\d+/g, " ")
    .split(/[._-]+/)
    .map((part) => compact(part))
    .filter((part) => part.length > 1 && !SKILL_OR_CERT_WORDS.has(fold(part)));
  if (parts.length < 2) return "";
  const candidate = prettyPersonName(parts.join(" "));
  return looksLikePersonName(candidate) ? candidate : "";
}

function candidateLines(rawText: string) {
  return rawText
    .split(/\r?\n/)
    .map((line) => compact(line.replace(/[|•·].*$/, "")))
    .filter(Boolean)
    .slice(0, 24);
}

export function nameFromRawText(rawText: string, blocked: string[] = []) {
  const lines = candidateLines(rawText);
  for (const line of lines) {
    const cleaned = stripNameDigits(line, rawText);
    if (looksLikePersonName(cleaned, blocked)) return prettyPersonName(cleaned);
  }
  for (let index = 0; index < lines.length - 1; index += 1) {
    const joined = `${lines[index]} ${lines[index + 1]}`;
    if (looksLikePersonName(joined, blocked)) return prettyPersonName(joined);
  }
  const blob = fold(rawText);
  const titled = rawText.match(/\b([A-ZÀ-Ÿ][a-zà-ÿ'’-]+)\s+([A-ZÀ-Ÿ]{2,}(?:\s+[A-ZÀ-Ÿ]{2,})?)\b/);
  if (titled) {
    const candidate = prettyPersonName(`${titled[1]} ${titled[2]}`);
    if (looksLikePersonName(candidate, blocked) && blob.includes(fold(candidate))) return candidate;
  }
  return "";
}

export function resolvePersonName(input: {
  current?: string;
  email?: string;
  rawText?: string;
  blocked?: string[];
}) {
  const blocked = input.blocked || [];
  const rawText = input.rawText || "";
  const current = stripNameDigits(input.current || "", rawText);
  if (looksLikePersonName(current, blocked)) return prettyPersonName(current);
  const fromRaw = nameFromRawText(rawText, blocked);
  if (fromRaw) return fromRaw;
  const fromEmail = nameFromEmail(input.email || "");
  if (fromEmail) return fromEmail;
  return "";
}

export function repairResumeIdentity(resume: ResumeData): ResumeData {
  const blocked = [
    ...resume.competences.map((item) => item.nom),
    ...resume.certifications,
    resume.identite.titre_poste,
  ].filter(Boolean);
  const current = compact(`${resume.identite.prenom} ${resume.identite.nom}`);
  const resolved = resolvePersonName({
    current,
    email: resume.contact.email,
    rawText: resume.raw_text,
    blocked,
  });
  if (!resolved) {
    if (looksLikeSkillOrCertName(current, blocked) || /\d/.test(current)) {
      return {
        ...resume,
        identite: { ...resume.identite, prenom: "", nom: "" },
      };
    }
    return resume;
  }
  const split = splitPersonName(resolved);
  if (split.prenom === resume.identite.prenom && split.nom === resume.identite.nom) return resume;
  return {
    ...resume,
    identite: { ...resume.identite, prenom: split.prenom, nom: split.nom },
  };
}
