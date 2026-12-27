import { getSupabaseBrowserClient, hasHostedAuthConfig } from "@/lib/supabase-browser";

const SYNC_TABLE = "support_snapshots";
let timer: number | null = null;

function readJson<T>(key: string, fallback: T) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function collectSnapshot(userId: string) {
  const profiles = readJson<{ items?: Array<{ id: string }> }>(`offrescv.${userId}.profiles`, { items: [] });
  const jobs = readJson<Record<string, { selected?: boolean; status?: string }>>(`offrescv.${userId}.jobs`, {});
  const manualJobs = readJson<unknown[]>(`offrescv.${userId}.manualJobs`, []);
  const letters = readJson<Record<string, string>>(`offrescv.${userId}.letters`, {});

  const savedJobs = Object.keys(jobs).length;
  const selectedJobs = Object.values(jobs).filter((entry) => entry?.selected !== false && (entry?.status || "open") === "open").length;

  return {
    user_id: userId,
    resume_profiles_count: Array.isArray(profiles.items) ? profiles.items.length : 0,
    saved_jobs_count: savedJobs,
    selected_jobs_count: selectedJobs,
    manual_jobs_count: Array.isArray(manualJobs) ? manualJobs.length : 0,
    letters_count: Object.keys(letters).length,
    updated_at: new Date().toISOString(),
  };
}

export function queueSupportSnapshotSync(userId: string) {
  if (typeof window === "undefined" || !userId || !hasHostedAuthConfig()) return;
  if (timer) window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    void syncSupportSnapshot(userId);
  }, 800);
}

export async function syncSupportSnapshot(userId: string) {
  if (typeof window === "undefined" || !userId || !hasHostedAuthConfig()) return;
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  const snapshot = collectSnapshot(userId);
  await supabase.from(SYNC_TABLE).upsert(snapshot, { onConflict: "user_id" });
}
