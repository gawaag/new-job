import type { SearchCriteria } from "./types";

export type LiveSourceStatus = {
  id: string;
  label: string;
  state: "pending" | "reading" | "done" | "paste-only" | "blocked" | "error";
  newOffers: number;
  detail: string;
};

export type LiveSearchStatus = {
  running: boolean;
  startedAt: string | null;
  finishedAt: string | null;
  site: string;
  message: string;
  delaySeconds: number;
  newOffers: number;
  totalOffers: number;
  sources: LiveSourceStatus[];
};

export const LIVE_WORKER_URL = "http://127.0.0.1:3002";

export function isLocalApp() {
  if (typeof window === "undefined") return false;
  return window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
}

export async function fetchLiveStatus() {
  const res = await fetch(`${LIVE_WORKER_URL}/status`);
  if (!res.ok) throw new Error("worker");
  return (await res.json()) as LiveSearchStatus;
}

export async function startLiveSearch(criteria: SearchCriteria) {
  const res = await fetch(`${LIVE_WORKER_URL}/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(criteria),
  });
  if (!res.ok) throw new Error("worker");
  return (await res.json()) as LiveSearchStatus;
}
