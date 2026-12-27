import { currentUserId } from "./client-auth";

export type CvUseMode = "original" | "editor";

export type OriginalCvMeta = {
  filename: string;
  mime: string;
  mode: CvUseMode;
  savedAt: string;
};

const DB_NAME = "offrescv-original-cv";
const STORE = "files";

function scoped(name: string) {
  const userId = currentUserId();
  if (!userId) return "";
  return `offrescv.${userId}.${name}`;
}

function metaKey(profileId: string) {
  return scoped(`profile.${profileId}.original`);
}

function fileKey(profileId: string) {
  const userId = currentUserId();
  if (!userId || !profileId) return "";
  return `${userId}:${profileId}`;
}

function currentProfileId() {
  if (typeof window === "undefined") return "";
  const userId = currentUserId();
  if (!userId) return "";
  try {
    const raw = window.localStorage.getItem(`offrescv.${userId}.profiles`);
    if (!raw) return "";
    const parsed = JSON.parse(raw) as { activeId?: string };
    return parsed.activeId || "";
  } catch {
    return "";
  }
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Impossible d'ouvrir le stockage du CV."));
  });
}

async function withStore<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = run(tx.objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Stockage du CV impossible."));
    tx.oncomplete = () => db.close();
  });
}

export function loadOriginalCvMeta(profileId = currentProfileId()): OriginalCvMeta | null {
  if (typeof window === "undefined" || !profileId) return null;
  const key = metaKey(profileId);
  if (!key) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OriginalCvMeta;
    if (!parsed?.filename || (parsed.mode !== "original" && parsed.mode !== "editor")) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function isOriginalCvMode(profileId = currentProfileId()) {
  return loadOriginalCvMeta(profileId)?.mode === "original";
}

export function saveOriginalCvMeta(profileId: string, meta: OriginalCvMeta) {
  const key = metaKey(profileId);
  if (!key) throw new Error("Connectez-vous pour enregistrer votre CV.");
  window.localStorage.setItem(key, JSON.stringify(meta));
}

export async function saveOriginalCvFile(profileId: string, file: Blob, meta: OriginalCvMeta) {
  const key = fileKey(profileId);
  if (!key) throw new Error("Connectez-vous pour enregistrer votre CV.");
  await withStore("readwrite", (store) => store.put(file, key));
  saveOriginalCvMeta(profileId, meta);
}

export async function loadOriginalCvFile(profileId = currentProfileId()): Promise<Blob | null> {
  const key = fileKey(profileId);
  if (!key || typeof window === "undefined") return null;
  try {
    const blob = await withStore("readonly", (store) => store.get(key));
    return blob instanceof Blob ? blob : null;
  } catch {
    return null;
  }
}

export async function downloadOriginalCv(profileId = currentProfileId()) {
  const meta = loadOriginalCvMeta(profileId);
  const blob = await loadOriginalCvFile(profileId);
  if (!meta || !blob) throw new Error("Aucun fichier de CV d'origine n'est enregistré.");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = meta.filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function copyOriginalCvMeta(fromId: string, toId: string) {
  const meta = loadOriginalCvMeta(fromId);
  if (!meta) return;
  saveOriginalCvMeta(toId, { ...meta, savedAt: new Date().toISOString() });
}

export async function copyOriginalCvFile(fromId: string, toId: string) {
  const blob = await loadOriginalCvFile(fromId);
  const meta = loadOriginalCvMeta(fromId);
  if (!blob || !meta) return;
  await saveOriginalCvFile(toId, blob, { ...meta, savedAt: new Date().toISOString() });
}

export async function deleteOriginalCv(profileId: string) {
  const keyMeta = metaKey(profileId);
  if (keyMeta) window.localStorage.removeItem(keyMeta);
  const key = fileKey(profileId);
  if (!key) return;
  try {
    await withStore("readwrite", (store) => store.delete(key));
  } catch {
    // The profile can still be removed if the file store is unavailable.
  }
}

export function setCvUseMode(profileId: string, mode: CvUseMode) {
  const meta = loadOriginalCvMeta(profileId);
  if (!meta) return;
  saveOriginalCvMeta(profileId, { ...meta, mode });
}

export function mimeForFilename(filename: string, fallback = "application/octet-stream") {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".docx")) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (lower.endsWith(".txt")) return "text/plain";
  return fallback;
}
