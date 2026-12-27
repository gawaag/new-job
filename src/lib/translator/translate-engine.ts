import { normalizeResume } from "../resume";
import type { ResumeData } from "../types";
import {
  applyExactGlossary,
  collectKeepTerms,
  glossaryLookup,
  protectTerms,
  restoreTerms,
  type TranslateLang,
} from "./glossary";
import type { WorkerReply } from "./translator.worker";

export type TranslateProgress = {
  status: string;
  progress: number;
};

type NativeTranslator = {
  translate: (text: string) => Promise<string>;
  destroy?: () => void;
};

type NativeTranslatorApi = {
  availability?: (options: { sourceLanguage: string; targetLanguage: string }) => Promise<string>;
  create: (options: {
    sourceLanguage: string;
    targetLanguage: string;
    monitor?: (monitor: { addEventListener: (type: string, listener: (event: { loaded?: number }) => void) => void }) => void;
  }) => Promise<NativeTranslator>;
};

const CACHE_PREFIX = "offrescv.translate.";
const CACHE_INDEX = "offrescv.translate.index";
const CACHE_LIMIT = 800;

let worker: Worker | null = null;
let workerSeq = 0;
const nativeCache = new Map<string, Promise<NativeTranslator | null>>();

function hashText(value: string) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

function cacheKey(text: string, source: TranslateLang, target: TranslateLang) {
  return `${CACHE_PREFIX}${source}-${target}.${hashText(`${source}|${target}|${text}`)}`;
}

function readCache(text: string, source: TranslateLang, target: TranslateLang) {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(cacheKey(text, source, target)) || "";
  } catch {
    return "";
  }
}

function writeCache(text: string, source: TranslateLang, target: TranslateLang, translated: string) {
  if (typeof window === "undefined" || !translated) return;
  try {
    const key = cacheKey(text, source, target);
    window.localStorage.setItem(key, translated);
    const index = JSON.parse(window.localStorage.getItem(CACHE_INDEX) || "[]") as string[];
    const next = [key, ...index.filter((item) => item !== key)];
    while (next.length > CACHE_LIMIT) {
      const drop = next.pop();
      if (drop) window.localStorage.removeItem(drop);
    }
    window.localStorage.setItem(CACHE_INDEX, JSON.stringify(next));
  } catch {
    // Quota exceeded: skip cache rather than blocking translation.
  }
}

function sourceLangFor(targetLang: TranslateLang): TranslateLang {
  return targetLang === "en" ? "fr" : "en";
}

function getNativeApi(): NativeTranslatorApi | null {
  if (typeof window === "undefined") return null;
  const api = (window as Window & { Translator?: NativeTranslatorApi }).Translator;
  return api && typeof api.create === "function" ? api : null;
}

async function getNativeTranslator(source: TranslateLang, target: TranslateLang, onProgress?: (progress: TranslateProgress) => void) {
  const api = getNativeApi();
  if (!api) return null;
  const key = `${source}-${target}`;
  if (!nativeCache.has(key)) {
    nativeCache.set(
      key,
      (async () => {
        try {
          if (api.availability) {
            const state = await api.availability({ sourceLanguage: source, targetLanguage: target });
            if (state === "unavailable") return null;
            if (state === "downloadable" || state === "downloading") {
              onProgress?.({ status: "Préparation du traducteur local (1re fois uniquement)…", progress: 8 });
            }
          }
          return await api.create({
            sourceLanguage: source,
            targetLanguage: target,
            monitor(monitor) {
              monitor.addEventListener("downloadprogress", (event) => {
                const loaded = typeof event.loaded === "number" ? Math.round(event.loaded * 100) : 0;
                onProgress?.({
                  status: "Préparation du traducteur local (1re fois uniquement)…",
                  progress: Math.max(1, Math.min(99, loaded)),
                });
              });
            },
          });
        } catch {
          return null;
        }
      })(),
    );
  }
  return nativeCache.get(key)!;
}

function getWorker() {
  if (typeof window === "undefined") throw new Error("La traduction se fait dans le navigateur.");
  if (!worker) {
    worker = new Worker(new URL("./translator.worker.ts", import.meta.url), { type: "module" });
  }
  return worker;
}

function translateWithWorker(
  text: string,
  source: TranslateLang,
  target: TranslateLang,
  onProgress?: (progress: TranslateProgress) => void,
) {
  return new Promise<string>((resolve, reject) => {
    const instance = getWorker();
    const id = ++workerSeq;
    const handle = (event: MessageEvent<WorkerReply>) => {
      const data = event.data;
      if (!data || data.id !== id) return;
      if (data.type === "progress") {
        onProgress?.({ status: data.status, progress: data.progress });
        return;
      }
      instance.removeEventListener("message", handle);
      if (data.type === "done") resolve(data.text);
      else reject(new Error(data.message));
    };
    instance.addEventListener("message", handle);
    instance.postMessage({ type: "translate", id, text, source, target });
  });
}

function splitSentences(text: string) {
  return text
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

async function translateRaw(
  text: string,
  source: TranslateLang,
  target: TranslateLang,
  onProgress?: (progress: TranslateProgress) => void,
) {
  const native = await getNativeTranslator(source, target, onProgress);
  if (native) {
    const sentences = splitSentences(text);
    if (sentences.length <= 1) return native.translate(text);
    const out: string[] = [];
    for (let i = 0; i < sentences.length; i++) {
      onProgress?.({
        status: `Traduction ${i + 1}/${sentences.length}…`,
        progress: Math.round(((i + 1) / sentences.length) * 100),
      });
      out.push(await native.translate(sentences[i]));
    }
    return out.join(" ");
  }
  return translateWithWorker(text, source, target, onProgress);
}

export async function translateText(
  text: string,
  targetLang: TranslateLang,
  onProgress?: (progress: TranslateProgress) => void,
  extraKeep: string[] = [],
) {
  const source = sourceLangFor(targetLang);
  const original = text ?? "";
  if (!original.trim() || source === targetLang) return original;

  const cached = readCache(original, source, targetLang);
  if (cached) {
    onProgress?.({ status: "Traduction déjà en cache.", progress: 100 });
    return cached;
  }

  const exact = glossaryLookup(original, targetLang);
  if (exact) {
    writeCache(original, source, targetLang, exact);
    return exact;
  }

  const protectedText = protectTerms(original, extraKeep);
  if (!protectedText.text.replace(/__KEEP_\d+__/g, "").trim()) {
    writeCache(original, source, targetLang, original);
    return original;
  }

  const translated = await translateRaw(protectedText.text, source, targetLang, onProgress);
  const restored = restoreTerms(translated, protectedText.tokens).trim() || original;
  const withGlossary = applyExactGlossary(restored, targetLang);
  writeCache(original, source, targetLang, withGlossary);
  return withGlossary;
}

async function translateField(
  value: string,
  targetLang: TranslateLang,
  extraKeep: string[],
  onProgress?: (progress: TranslateProgress) => void,
) {
  if (!value.trim()) return value;
  const exact = glossaryLookup(value, targetLang);
  if (exact) return exact;
  return translateText(value, targetLang, onProgress, extraKeep);
}

async function translateList(
  items: string[],
  targetLang: TranslateLang,
  extraKeep: string[],
  label: string,
  onProgress?: (progress: TranslateProgress) => void,
) {
  const next: string[] = [];
  for (let i = 0; i < items.length; i++) {
    onProgress?.({
      status: `${label} (${i + 1}/${items.length})…`,
      progress: Math.round(((i + 1) / Math.max(items.length, 1)) * 100),
    });
    next.push(await translateField(items[i], targetLang, extraKeep, onProgress));
  }
  return next;
}

export async function translateResume(
  data: ResumeData,
  targetLang: TranslateLang,
  onProgress?: (progress: TranslateProgress) => void,
): Promise<ResumeData> {
  const source = normalizeResume(structuredClone(data));
  const extraKeep = collectKeepTerms([
    source.identite.prenom,
    source.identite.nom,
    source.contact.email,
    source.contact.telephone,
    source.contact.linkedin,
    source.contact.portfolio,
    source.contact.github,
    ...source.experiences.map((item) => item.entreprise),
    ...source.formations.map((item) => item.etablissement),
    ...source.competences.map((item) => item.nom),
    ...source.references.map((item) => item.nom),
    ...source.references.map((item) => item.contact),
  ]);

  onProgress?.({ status: "Préparation du traducteur local (1re fois uniquement)…", progress: 1 });

  const next = structuredClone(source);
  next.identite.titre_poste = await translateField(source.identite.titre_poste, targetLang, extraKeep, onProgress);
  next.identite.accroche = await translateField(source.identite.accroche, targetLang, extraKeep, onProgress);
  next.identite.permis = await translateField(source.identite.permis, targetLang, extraKeep, onProgress);
  next.identite.nationalite = await translateField(source.identite.nationalite, targetLang, extraKeep, onProgress);
  next.contact.adresse = await translateField(source.contact.adresse, targetLang, extraKeep, onProgress);
  next.contact.ville = source.contact.ville;
  next.contact.pays = await translateField(source.contact.pays, targetLang, extraKeep, onProgress);

  for (let i = 0; i < source.experiences.length; i++) {
    onProgress?.({
      status: `Traduction des expériences (${i + 1}/${source.experiences.length})…`,
      progress: Math.round(((i + 1) / Math.max(source.experiences.length, 1)) * 100),
    });
    const item = source.experiences[i];
    next.experiences[i] = {
      ...item,
      poste: await translateField(item.poste, targetLang, extraKeep, onProgress),
      secteur: await translateField(item.secteur, targetLang, extraKeep, onProgress),
      type_contrat: glossaryLookup(item.type_contrat, targetLang) || (await translateField(item.type_contrat, targetLang, extraKeep, onProgress)),
      ville: item.ville,
      missions: await translateList(item.missions, targetLang, extraKeep, `Traduction des expériences (${i + 1}/${source.experiences.length})`, onProgress),
      resultats: await translateList(item.resultats, targetLang, extraKeep, `Traduction des expériences (${i + 1}/${source.experiences.length})`, onProgress),
    };
  }

  onProgress?.({ status: "Traduction des formations…", progress: 70 });
  for (let i = 0; i < source.formations.length; i++) {
    const item = source.formations[i];
    next.formations[i] = {
      ...item,
      diplome: await translateField(item.diplome, targetLang, extraKeep, onProgress),
      mention_ou_details: await translateField(item.mention_ou_details, targetLang, extraKeep, onProgress),
      ville: item.ville,
    };
  }

  onProgress?.({ status: "Traduction des compétences…", progress: 80 });
  for (let i = 0; i < source.competences.length; i++) {
    const item = source.competences[i];
    next.competences[i] = {
      nom: extraKeep.some((term) => term.toLowerCase() === item.nom.toLowerCase())
        ? item.nom
        : await translateField(item.nom, targetLang, extraKeep, onProgress),
      categorie: glossaryLookup(item.categorie, targetLang) || (await translateField(item.categorie, targetLang, extraKeep, onProgress)),
      niveau: glossaryLookup(item.niveau, targetLang) || (await translateField(item.niveau, targetLang, extraKeep, onProgress)),
    };
  }

  onProgress?.({ status: "Traduction des langues…", progress: 88 });
  next.langues = [];
  for (const item of source.langues) {
    next.langues.push({
      langue: glossaryLookup(item.langue, targetLang) || (await translateField(item.langue, targetLang, extraKeep, onProgress)),
      niveau: glossaryLookup(item.niveau, targetLang) || (await translateField(item.niveau, targetLang, extraKeep, onProgress)),
    });
  }

  next.certifications = await translateList(source.certifications, targetLang, extraKeep, "Traduction des certifications", onProgress);
  next.atouts = await translateList(source.atouts, targetLang, extraKeep, "Traduction des atouts", onProgress);
  next.centres_interet = await translateList(source.centres_interet, targetLang, extraKeep, "Traduction des centres d'intérêt", onProgress);

  next.projets = [];
  for (const item of source.projets) {
    next.projets.push({
      nom: await translateField(item.nom, targetLang, extraKeep, onProgress),
      description: await translateField(item.description, targetLang, extraKeep, onProgress),
    });
  }

  next.references = [];
  for (const item of source.references) {
    next.references.push({
      nom: item.nom,
      poste: await translateField(item.poste, targetLang, extraKeep, onProgress),
      contact: item.contact,
    });
  }

  next.blocs_custom = [];
  for (const item of source.blocs_custom) {
    next.blocs_custom.push({
      titre: await translateField(item.titre, targetLang, extraKeep, onProgress),
      contenu: await translateField(item.contenu, targetLang, extraKeep, onProgress),
    });
  }

  next.theme = { ...source.theme, lang: targetLang };
  next.raw_text = source.raw_text;
  onProgress?.({ status: "Traduction terminée.", progress: 100 });
  return next;
}

export async function translateCoverLetter(
  text: string,
  targetLang: TranslateLang,
  onProgress?: (progress: TranslateProgress) => void,
) {
  onProgress?.({ status: "Traduction de la lettre…", progress: 10 });
  const paragraphs = text.split(/\n{2,}/);
  const translated: string[] = [];
  for (let i = 0; i < paragraphs.length; i++) {
    onProgress?.({
      status: `Traduction de la lettre (${i + 1}/${paragraphs.length})…`,
      progress: Math.round(((i + 1) / Math.max(paragraphs.length, 1)) * 100),
    });
    const paragraph = paragraphs[i];
    translated.push(paragraph.trim() ? await translateText(paragraph, targetLang, onProgress) : "");
  }
  onProgress?.({ status: "Traduction terminée.", progress: 100 });
  return translated.join("\n\n");
}

export function detectSourceLang(targetLang: TranslateLang): TranslateLang {
  return sourceLangFor(targetLang);
}
