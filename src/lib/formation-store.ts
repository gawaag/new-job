import { currentUserId } from "./client-auth";

export type FormationProgress = {
  done: boolean;
  notes: string;
};

export type CustomYoutubeItem = {
  id: string;
  title: string;
  url: string;
  videoId: string;
  done: boolean;
  notes: string;
};

export type FormationState = {
  resources: Record<string, FormationProgress>;
  videos: CustomYoutubeItem[];
};

const EMPTY: FormationState = { resources: {}, videos: [] };

function storageKey() {
  const userId = currentUserId();
  if (userId) return `offrescv.${userId}.formation`;
  return "offrescv.guest.formation";
}

export function loadFormationState(): FormationState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(storageKey());
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<FormationState>;
    return {
      resources: parsed.resources && typeof parsed.resources === "object" ? parsed.resources : {},
      videos: Array.isArray(parsed.videos) ? parsed.videos : [],
    };
  } catch {
    return EMPTY;
  }
}

export function saveFormationState(state: FormationState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKey(), JSON.stringify(state));
}

export function resourceProgress(state: FormationState, id: string): FormationProgress {
  return state.resources[id] || { done: false, notes: "" };
}
