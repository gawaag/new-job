import { currentUserId } from "../client-auth";
import type { LetterTone } from "./phrase-bank";

export type StyleMemory = {
  tone: LetterTone;
  favoritePhrases: string[];
  bannedPhrases: string[];
  edits: Record<string, string>;
  structures: string[];
};

const DEFAULT_MEMORY: StyleMemory = {
  tone: "sobre",
  favoritePhrases: [],
  bannedPhrases: [],
  edits: {},
  structures: [],
};

function key() {
  const userId = currentUserId();
  return userId ? `offrescv.${userId}.styleMemory` : "";
}

export function loadStyleMemory(): StyleMemory {
  if (typeof window === "undefined") return { ...DEFAULT_MEMORY };
  const storageKey = key();
  if (!storageKey) return { ...DEFAULT_MEMORY };
  try {
    return { ...DEFAULT_MEMORY, ...(JSON.parse(window.localStorage.getItem(storageKey) || "{}") as Partial<StyleMemory>) };
  } catch {
    return { ...DEFAULT_MEMORY };
  }
}

export function saveStyleMemory(memory: StyleMemory) {
  const storageKey = key();
  if (!storageKey) return;
  window.localStorage.setItem(storageKey, JSON.stringify(memory));
}

export function rememberTone(tone: LetterTone) {
  const memory = loadStyleMemory();
  saveStyleMemory({ ...memory, tone });
}

export function rememberFavorite(phrase: string) {
  const memory = loadStyleMemory();
  const favoritePhrases = [phrase, ...memory.favoritePhrases.filter((item) => item !== phrase)].slice(0, 30);
  saveStyleMemory({ ...memory, favoritePhrases });
}

export function banPhrase(phrase: string) {
  const memory = loadStyleMemory();
  const bannedPhrases = [phrase, ...memory.bannedPhrases.filter((item) => item !== phrase)].slice(0, 40);
  saveStyleMemory({ ...memory, bannedPhrases });
}

export function rememberEdit(original: string, edited: string) {
  const memory = loadStyleMemory();
  saveStyleMemory({ ...memory, edits: { ...memory.edits, [original]: edited } });
}

export function rememberStructure(structure: string) {
  const memory = loadStyleMemory();
  saveStyleMemory({ ...memory, structures: [structure, ...memory.structures.filter((item) => item !== structure)].slice(0, 10) });
}
