import { normalizeRestrictedText } from "@/lib/restricted-jobs-filter";

export const DEFAULT_TITLE_WORDS = ["responsable", "chef", "directeur", "manager"] as const;
export const DEFAULT_TITLE_WORDS_TEXT = DEFAULT_TITLE_WORDS.join(", ");

export function titleWordsStorageKey(userId: string) {
  return userId ? `offrescv.${userId}.titleWords` : "offrescv.guest.titleWords";
}

export function titleFilterEnabledKey(userId: string) {
  return userId ? `offrescv.${userId}.excludeTitleWords` : "offrescv.guest.excludeTitleWords";
}

export function parseTitleWords(raw: string) {
  return Array.from(
    new Set(
      raw
        .split(/[\n,;]+/)
        .map((item) => normalizeRestrictedText(item))
        .filter(Boolean),
    ),
  );
}

export function titleHasExcludedWord(title: string, words: string[]) {
  const normalizedTitle = normalizeRestrictedText(title || "");
  if (!normalizedTitle || words.length === 0) return false;
  return words.some((word) => normalizedTitle.includes(word));
}

export function loadTitleWordsText(userId: string) {
  if (typeof window === "undefined") return DEFAULT_TITLE_WORDS_TEXT;
  const stored = window.localStorage.getItem(titleWordsStorageKey(userId));
  return stored === null ? DEFAULT_TITLE_WORDS_TEXT : stored;
}

export function loadTitleFilterEnabled(userId: string) {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(titleFilterEnabledKey(userId)) !== "0";
}
