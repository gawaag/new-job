export const APP_NAME = "New Job";
export const USER_AGENT =
  "HyperyscoJobs/1.0 (aide a la recherche d'emploi; pages publiques uniquement; delais polis)";
export const SCRAPE_DELAY_MS_MIN = 10000;
export const SCRAPE_DELAY_MS_MAX = 15000;
export const DAILY_JOB_CAP = 900;
export const LIVE_PAGES_PER_SOURCE = 2;
export const LIVE_WORKER_PORT = 3002;
export const LISTING_PAGE_SIZE = 20;
export const MAX_DETAIL_FETCHES = 12;
export const SESSION_COOKIE = "offrescv_session";
export const OLLAMA_URL = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
export const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "qwen2.5:7b";
