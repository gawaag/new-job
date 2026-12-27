import { currentAccount, currentUserId } from "./client-auth";
import {
  activeProfileId,
  listProfiles,
  loadJobState,
  loadLettersMap,
  loadManualJobs,
  loadOfferProfilesMap,
  loadOfferThemesMap,
  loadProfileResume,
  replaceProfiles,
  saveJobState,
  saveLettersMap,
  saveManualJobs,
  saveOfferProfilesMap,
  saveOfferThemesMap,
  type JobState,
  type ResumeProfileMeta,
} from "./client-store";
import { normalizeResume } from "./resume";
import type { Job, ResumeData, ResumeTheme } from "./types";

export type UserDossier = {
  format: "hyperysco-dossier";
  version: 1;
  exportedAt: string;
  userId: string;
  email: string;
  profiles: {
    activeId: string;
    items: ResumeProfileMeta[];
    resumes: Record<string, ResumeData>;
  };
  letters: Record<string, string>;
  applications: JobState;
  offerThemes: Record<string, ResumeTheme>;
  offerProfiles: Record<string, string>;
  manualJobs: Job[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function buildDossier(): UserDossier {
  const account = currentAccount();
  const userId = currentUserId();
  if (!account || !userId) throw new Error("Connectez-vous pour exporter votre dossier.");
  const items = listProfiles();
  const resumes: Record<string, ResumeData> = {};
  for (const item of items) resumes[item.id] = loadProfileResume(item.id);
  return {
    format: "hyperysco-dossier",
    version: 1,
    exportedAt: new Date().toISOString(),
    userId,
    email: account.email,
    profiles: {
      activeId: activeProfileId() || items[0]?.id || "",
      items,
      resumes,
    },
    letters: loadLettersMap(),
    applications: loadJobState(),
    offerThemes: loadOfferThemesMap(),
    offerProfiles: loadOfferProfilesMap(),
    manualJobs: loadManualJobs(),
  };
}

export function downloadDossier() {
  const dossier = buildDossier();
  const blob = new Blob([JSON.stringify(dossier, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `hyperysco-dossier-${stamp}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function parseDossier(raw: unknown): UserDossier {
  if (!isRecord(raw)) throw new Error("Ce fichier n’est pas un dossier New Job.");
  if (raw.format !== "hyperysco-dossier" || raw.version !== 1) {
    throw new Error("Ce fichier n’est pas un dossier New Job version 1.");
  }
  if (!isRecord(raw.profiles) || !Array.isArray(raw.profiles.items) || !isRecord(raw.profiles.resumes)) {
    throw new Error("Le dossier ne contient pas de CV lisibles.");
  }
  const profiles = raw.profiles as { activeId?: unknown; items: unknown[]; resumes: Record<string, unknown> };
  const items = profiles.items
    .map((item) => {
      if (!isRecord(item)) return null;
      const id = String(item.id || "").trim();
      const name = String(item.name || "").trim() || "CV importé";
      return id ? { id, name } : null;
    })
    .filter((item): item is ResumeProfileMeta => Boolean(item));
  if (!items.length) throw new Error("Le dossier ne contient aucun CV.");
  const resumes: Record<string, ResumeData> = {};
  for (const item of items) {
    resumes[item.id] = normalizeResume((profiles.resumes as Record<string, unknown>)[item.id]);
  }
  const activeId = items.some((item) => item.id === profiles.activeId) ? String(profiles.activeId) : items[0].id;
  const letters: Record<string, string> = {};
  if (isRecord(raw.letters)) {
    for (const [key, value] of Object.entries(raw.letters)) letters[key] = String(value ?? "");
  }
  const applications: JobState = {};
  if (isRecord(raw.applications)) {
    for (const [key, value] of Object.entries(raw.applications)) {
      if (!isRecord(value)) continue;
      const status = String(value.status || "open");
      applications[key] = {
        selected: value.selected !== false,
        status: ["open", "applied", "followup", "interview", "offer", "closed", "cancelled", "hidden"].includes(status)
          ? (status as JobState[string]["status"])
          : "open",
        appliedAt: typeof value.appliedAt === "string" ? value.appliedAt : undefined,
      };
    }
  }
  return {
    format: "hyperysco-dossier",
    version: 1,
    exportedAt: String(raw.exportedAt || ""),
    userId: String(raw.userId || ""),
    email: String(raw.email || ""),
    profiles: { activeId, items, resumes },
    letters,
    applications,
    offerThemes: isRecord(raw.offerThemes) ? (raw.offerThemes as Record<string, ResumeTheme>) : {},
    offerProfiles: isRecord(raw.offerProfiles)
      ? Object.fromEntries(Object.entries(raw.offerProfiles).map(([key, value]) => [key, String(value ?? "")]))
      : {},
    manualJobs: Array.isArray(raw.manualJobs) ? (raw.manualJobs as Job[]) : [],
  };
}

export function importDossier(raw: unknown) {
  const userId = currentUserId();
  if (!userId) throw new Error("Connectez-vous pour importer un dossier.");
  const dossier = parseDossier(raw);
  replaceProfiles({ activeId: dossier.profiles.activeId, items: dossier.profiles.items }, dossier.profiles.resumes);
  saveLettersMap(dossier.letters);
  saveJobState(dossier.applications);
  saveOfferThemesMap(dossier.offerThemes);
  saveOfferProfilesMap(dossier.offerProfiles);
  saveManualJobs(dossier.manualJobs);
  return dossier;
}

export async function readDossierFile(file: File) {
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Le fichier n’est pas un JSON lisible.");
  }
  return parseDossier(parsed);
}
