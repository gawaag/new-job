import { currentUserId } from "./client-auth";
import { demoAmineResume, demoLocalTestResume } from "./demo-resume";
import { copyOriginalCvFile, copyOriginalCvMeta, deleteOriginalCv } from "./original-cv";
import { emptyResume, normalizeResume } from "./resume";
import { queueSupportSnapshotSync } from "./support-sync";
import type { Job, JobStatus, ResumeData, ResumeTheme, SearchCriteria } from "./types";

export type JobState = Record<string, { selected: boolean; status: JobStatus; appliedAt?: string }>;
export type ResumeProfileMeta = { id: string; name: string };
type ProfileIndex = { activeId: string; items: ResumeProfileMeta[] };

function scoped(name: string) {
  const userId = currentUserId();
  if (!userId) return "";
  return `offrescv.${userId}.${name}`;
}

function newProfileId() {
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function readIndex(): ProfileIndex | null {
  const key = scoped("profiles");
  if (!key) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ProfileIndex;
    if (!parsed?.activeId || !Array.isArray(parsed.items) || !parsed.items.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeIndex(index: ProfileIndex) {
  const key = scoped("profiles");
  if (!key) throw new Error("Connectez-vous pour enregistrer votre CV.");
  window.localStorage.setItem(key, JSON.stringify(index));
}

function profileKey(id: string) {
  return scoped(`profile.${id}`);
}

function profileEnKey(id: string) {
  return scoped(`profile.${id}.en`);
}

function writeProfile(id: string, resume: ResumeData) {
  const key = profileKey(id);
  if (!key) throw new Error("Connectez-vous pour enregistrer votre CV.");
  window.localStorage.setItem(key, JSON.stringify(normalizeResume(resume)));
}

function readProfile(id: string): ResumeData {
  const key = profileKey(id);
  if (!key) return emptyResume();
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return normalizeResume(JSON.parse(raw));
  } catch {
    return emptyResume();
  }
  return emptyResume();
}

function ensureProfiles(): ProfileIndex {
  if (typeof window === "undefined") return { activeId: "", items: [] };
  const existing = readIndex();
  if (existing) return existing;
  const userId = currentUserId();
  if (!userId) return { activeId: "", items: [] };
  const id = newProfileId();
  let resume = emptyResume();
  try {
    const legacy = window.localStorage.getItem(scoped("resume"));
    if (legacy) resume = normalizeResume(JSON.parse(legacy));
    else if (userId === "demo_amine") resume = demoAmineResume();
    else if (userId === "demo_test_local") resume = demoLocalTestResume();
  } catch {
    resume =
      userId === "demo_amine"
        ? demoAmineResume()
        : userId === "demo_test_local"
          ? demoLocalTestResume()
          : emptyResume();
  }
  const index = { activeId: id, items: [{ id, name: "CV principal" }] };
  writeIndex(index);
  writeProfile(id, resume);
  return index;
}

export function listProfiles(): ResumeProfileMeta[] {
  if (typeof window === "undefined") return [];
  return ensureProfiles().items;
}

export function activeProfileId() {
  if (typeof window === "undefined") return "";
  return ensureProfiles().activeId;
}

export function loadProfileResume(id: string): ResumeData {
  if (typeof window === "undefined") return emptyResume();
  ensureProfiles();
  return readProfile(id);
}

export function saveProfileResume(id: string, resume: ResumeData) {
  ensureProfiles();
  writeProfile(id, resume);
  if (id === ensureProfiles().activeId) {
    const legacy = scoped("resume");
    if (legacy) window.localStorage.setItem(legacy, JSON.stringify(normalizeResume(resume)));
  }
}

export function loadProfileResumeEn(id: string): ResumeData | null {
  if (typeof window === "undefined") return null;
  ensureProfiles();
  const key = profileEnKey(id);
  if (!key) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return normalizeResume(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveProfileResumeEn(id: string, resume: ResumeData) {
  ensureProfiles();
  const key = profileEnKey(id);
  if (!key) throw new Error("Connectez-vous pour enregistrer votre CV.");
  window.localStorage.setItem(key, JSON.stringify(normalizeResume({ ...resume, theme: { ...resume.theme, lang: "en" } })));
}

export function switchProfile(id: string) {
  const index = ensureProfiles();
  if (!index.items.some((item) => item.id === id)) throw new Error("Ce CV n'existe pas.");
  writeIndex({ ...index, activeId: id });
  return readProfile(id);
}

export function createProfile(name: string, resume?: ResumeData) {
  const index = ensureProfiles();
  const id = newProfileId();
  const label = name.trim() || `CV ${index.items.length + 1}`;
  writeProfile(id, resume || emptyResume());
  writeIndex({ activeId: id, items: [...index.items, { id, name: label }] });
  return id;
}

export function renameProfile(id: string, name: string) {
  const index = ensureProfiles();
  const label = name.trim();
  if (!label) throw new Error("Donnez un nom à ce CV.");
  writeIndex({
    ...index,
    items: index.items.map((item) => (item.id === id ? { ...item, name: label } : item)),
  });
}

export function duplicateProfile(id: string) {
  const index = ensureProfiles();
  const source = index.items.find((item) => item.id === id);
  if (!source) throw new Error("Ce CV n'existe pas.");
  const nextId = newProfileId();
  writeProfile(nextId, readProfile(id));
  const english = loadProfileResumeEn(id);
  if (english) saveProfileResumeEn(nextId, english);
  copyOriginalCvMeta(id, nextId);
  void copyOriginalCvFile(id, nextId);
  writeIndex({
    activeId: nextId,
    items: [...index.items, { id: nextId, name: `${source.name} (copie)` }],
  });
  return nextId;
}

export function deleteProfile(id: string) {
  const index = ensureProfiles();
  if (index.items.length < 2) throw new Error("Gardez au moins un CV.");
  const items = index.items.filter((item) => item.id !== id);
  const key = profileKey(id);
  if (key) window.localStorage.removeItem(key);
  const enKey = profileEnKey(id);
  if (enKey) window.localStorage.removeItem(enKey);
  void deleteOriginalCv(id);
  const activeId = index.activeId === id ? items[0].id : index.activeId;
  writeIndex({ activeId, items });
  return readProfile(activeId);
}

export function loadResume(): ResumeData {
  if (typeof window === "undefined") return emptyResume();
  const index = ensureProfiles();
  if (!index.activeId) return emptyResume();
  return readProfile(index.activeId);
}

export function saveResume(resume: ResumeData) {
  const index = ensureProfiles();
  if (!index.activeId) throw new Error("Connectez-vous pour enregistrer votre CV.");
  writeProfile(index.activeId, resume);
  const legacy = scoped("resume");
  if (legacy) window.localStorage.setItem(legacy, JSON.stringify(normalizeResume(resume)));
  const userId = currentUserId();
  if (userId) queueSupportSnapshotSync(userId);
}

export function loadResumeEn(): ResumeData | null {
  if (typeof window === "undefined") return null;
  const index = ensureProfiles();
  if (!index.activeId) return null;
  return loadProfileResumeEn(index.activeId);
}

export function saveResumeEn(resume: ResumeData) {
  const index = ensureProfiles();
  if (!index.activeId) throw new Error("Connectez-vous pour enregistrer votre CV.");
  saveProfileResumeEn(index.activeId, resume);
}

export function loadJobState(): JobState {
  if (typeof window === "undefined") return {};
  const key = scoped("jobs");
  if (!key) return {};
  try {
    return JSON.parse(window.localStorage.getItem(key) || "{}") as JobState;
  } catch {
    return {};
  }
}

export function saveJobState(state: JobState) {
  const key = scoped("jobs");
  if (!key) return;
  window.localStorage.setItem(key, JSON.stringify(state));
  const userId = currentUserId();
  if (userId) queueSupportSnapshotSync(userId);
}

export function loadManualJobs(): Job[] {
  if (typeof window === "undefined") return [];
  const key = scoped("manualJobs");
  if (!key) return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || "[]") as Job[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveManualJobs(jobs: Job[]) {
  const key = scoped("manualJobs");
  if (!key) throw new Error("Connectez-vous pour enregistrer une offre.");
  window.localStorage.setItem(key, JSON.stringify(jobs));
  const userId = currentUserId();
  if (userId) queueSupportSnapshotSync(userId);
}

export function addManualJob(input: { title: string; company: string; description: string }): Job {
  const title = input.title.trim();
  const company = input.company.trim();
  const description = input.description.trim();
  if (!title || !company || !description) throw new Error("Indiquez le titre, l'entreprise et le texte de l'offre.");
  const now = new Date();
  const job: Job = {
    id: now.getTime(),
    source: "Saisie manuelle",
    source_id: `manual-${now.getTime()}`,
    title,
    company,
    location: "",
    contract: "",
    description,
    url: "",
    posted_at: now.toISOString().slice(0, 10),
    scraped_at: now.toISOString(),
  };
  saveManualJobs([job, ...loadManualJobs()]);
  return job;
}

export function findStoredJob(id: string, published: Job[] = []) {
  return published.find((job) => String(job.id) === id) || loadManualJobs().find((job) => String(job.id) === id) || null;
}

export function loadSearch(): SearchCriteria {
  if (typeof window === "undefined") return { what: "", city: "", country: "France", contract: "", posted: "all" };
  try {
    return {
      what: "",
      city: "",
      country: "France",
      contract: "",
      posted: "all",
      ...(JSON.parse(window.localStorage.getItem("offrescv.search") || "{}") as Partial<SearchCriteria>),
    };
  } catch {
    return { what: "", city: "", country: "France", contract: "", posted: "all" };
  }
}

export function saveSearch(criteria: SearchCriteria) {
  window.localStorage.setItem("offrescv.search", JSON.stringify(criteria));
}

export function loadLetter(jobId: string) {
  if (typeof window === "undefined") return "";
  const key = scoped("letters");
  if (!key) return "";
  try {
    const all = JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, string>;
    return all[jobId] || "";
  } catch {
    return "";
  }
}

export function loadOfferTheme(jobId: string) {
  if (typeof window === "undefined") return null;
  const key = scoped("offerThemes");
  if (!key) return null;
  try {
    const all = JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, ResumeTheme>;
    return all[jobId] || null;
  } catch {
    return null;
  }
}

export function saveOfferTheme(jobId: string, theme: ResumeTheme) {
  const key = scoped("offerThemes");
  if (!key) return;
  const all = JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, ResumeTheme>;
  all[jobId] = theme;
  window.localStorage.setItem(key, JSON.stringify(all));
}

export function loadOfferProfile(jobId: string) {
  if (typeof window === "undefined") return "";
  const key = scoped("offerProfiles");
  if (!key) return "";
  try {
    const all = JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, string>;
    return all[jobId] || "";
  } catch {
    return "";
  }
}

export function saveOfferProfile(jobId: string, profileId: string) {
  const key = scoped("offerProfiles");
  if (!key) return;
  const all = JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, string>;
  all[jobId] = profileId;
  window.localStorage.setItem(key, JSON.stringify(all));
}

export type LetterChoice = "cv" | "models";

export function loadLetterChoice(jobId: string): LetterChoice | "" {
  if (typeof window === "undefined") return "";
  const key = scoped("letterChoices");
  if (!key) return "";
  try {
    const all = JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, LetterChoice>;
    return all[jobId] === "models" || all[jobId] === "cv" ? all[jobId] : "";
  } catch {
    return "";
  }
}

export function saveLetterChoice(jobId: string, choice: LetterChoice) {
  const key = scoped("letterChoices");
  if (!key) return;
  const all = JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, LetterChoice>;
  all[jobId] = choice;
  window.localStorage.setItem(key, JSON.stringify(all));
}

export function saveLetter(jobId: string, letter: string) {
  const key = scoped("letters");
  if (!key) return;
  const all = JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, string>;
  all[jobId] = letter;
  window.localStorage.setItem(key, JSON.stringify(all));
  const userId = currentUserId();
  if (userId) queueSupportSnapshotSync(userId);
}

export function loadLetterEn(jobId: string) {
  if (typeof window === "undefined") return "";
  const key = scoped("lettersEn");
  if (!key) return "";
  try {
    const all = JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, string>;
    return all[jobId] || "";
  } catch {
    return "";
  }
}

export function saveLetterEn(jobId: string, letter: string) {
  const key = scoped("lettersEn");
  if (!key) return;
  const all = JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, string>;
  all[jobId] = letter;
  window.localStorage.setItem(key, JSON.stringify(all));
}

export function loadOfferResume(jobId: string): ResumeData | null {
  if (typeof window === "undefined") return null;
  const key = scoped("offerResumes");
  if (!key) return null;
  try {
    const all = JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, ResumeData>;
    return all[jobId] ? normalizeResume(all[jobId]) : null;
  } catch {
    return null;
  }
}

export function saveOfferResume(jobId: string, resume: ResumeData) {
  const key = scoped("offerResumes");
  if (!key) return;
  const all = JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, ResumeData>;
  all[jobId] = normalizeResume(resume);
  window.localStorage.setItem(key, JSON.stringify(all));
}

export function loadOfferResumeEn(jobId: string): ResumeData | null {
  if (typeof window === "undefined") return null;
  const key = scoped("offerResumesEn");
  if (!key) return null;
  try {
    const all = JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, ResumeData>;
    return all[jobId] ? normalizeResume(all[jobId]) : null;
  } catch {
    return null;
  }
}

export function saveOfferResumeEn(jobId: string, resume: ResumeData) {
  const key = scoped("offerResumesEn");
  if (!key) return;
  const all = JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, ResumeData>;
  all[jobId] = normalizeResume({ ...resume, theme: { ...resume.theme, lang: "en" } });
  window.localStorage.setItem(key, JSON.stringify(all));
}

export function loadLettersMap(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const key = scoped("letters");
  if (!key) return {};
  try {
    return JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

export function saveLettersMap(letters: Record<string, string>) {
  const key = scoped("letters");
  if (!key) throw new Error("Connectez-vous pour enregistrer vos lettres.");
  window.localStorage.setItem(key, JSON.stringify(letters));
  const userId = currentUserId();
  if (userId) queueSupportSnapshotSync(userId);
}

export function loadOfferThemesMap(): Record<string, ResumeTheme> {
  if (typeof window === "undefined") return {};
  const key = scoped("offerThemes");
  if (!key) return {};
  try {
    return JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, ResumeTheme>;
  } catch {
    return {};
  }
}

export function saveOfferThemesMap(themes: Record<string, ResumeTheme>) {
  const key = scoped("offerThemes");
  if (!key) return;
  window.localStorage.setItem(key, JSON.stringify(themes));
}

export function loadOfferProfilesMap(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const key = scoped("offerProfiles");
  if (!key) return {};
  try {
    return JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

export function saveOfferProfilesMap(profiles: Record<string, string>) {
  const key = scoped("offerProfiles");
  if (!key) return;
  window.localStorage.setItem(key, JSON.stringify(profiles));
}

export function replaceProfiles(index: { activeId: string; items: ResumeProfileMeta[] }, resumes: Record<string, ResumeData>) {
  if (!index.activeId || !index.items.length) throw new Error("Le fichier ne contient aucun CV.");
  const current = ensureProfiles();
  for (const item of index.items) writeProfile(item.id, resumes[item.id] || emptyResume());
  writeIndex(index);
  for (const item of current.items) {
    if (index.items.some((next) => next.id === item.id)) continue;
    const key = profileKey(item.id);
    if (key) window.localStorage.removeItem(key);
  }
  const active = resumes[index.activeId] || emptyResume();
  const legacy = scoped("resume");
  if (legacy) window.localStorage.setItem(legacy, JSON.stringify(normalizeResume(active)));
  const userId = currentUserId();
  if (userId) queueSupportSnapshotSync(userId);
}

export { loadSiteTheme, saveSiteTheme, type SiteTheme } from "./site-prefs";
