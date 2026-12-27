import { getSupabaseBrowserClient, hasHostedAuthConfig } from "@/lib/supabase-browser";
import { queueSupportSnapshotSync } from "@/lib/support-sync";

export type LocalAccount = {
  id: string;
  email: string;
  name: string;
  role?: "user" | "admin";
  passwordHash: string;
};

const ACCOUNTS_KEY = "offrescv.accounts";
const SESSION_KEY = "offrescv.session";
const ACCOUNT_CACHE_KEY = "offrescv.account.cache";
const PROFILE_TABLE = "profiles";

/** First hosted account. Only a PBKDF2 hash is stored; the password is never shipped. */
const OWNER_ACCOUNT: LocalAccount = {
  id: "owner_primary",
  email: "chebaibinouhayla@gmail.com",
  name: "chebaibinouhayla@gmail.com",
  passwordHash:
    "pbkdf2$210000$4aade0d96eda6693f95dc31210fad812$ed7fd8fe7f3c7f62af37c1fe4ffc2b46898ca314dd3ee11874d910b3caf8de5e",
};

function readAccounts(): LocalAccount[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(ACCOUNTS_KEY) || "[]") as LocalAccount[];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: LocalAccount[]) {
  window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function readCachedAccount() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ACCOUNT_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Omit<LocalAccount, "passwordHash">;
  } catch {
    return null;
  }
}

function writeCachedAccount(account: Omit<LocalAccount, "passwordHash"> | null) {
  if (typeof window === "undefined") return;
  if (!account) {
    window.localStorage.removeItem(ACCOUNT_CACHE_KEY);
    return;
  }
  window.localStorage.setItem(ACCOUNT_CACHE_KEY, JSON.stringify(account));
}

function toHex(bytes: ArrayBuffer | Uint8Array) {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  return Array.from(view)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function fromHex(hex: string) {
  const clean = hex.trim();
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

async function hashPassword(password: string) {
  const data = new TextEncoder().encode(`offrescv:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return toHex(digest);
}

async function hashPasswordPbkdf2(password: string, saltHex: string, iterations: number) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: fromHex(saltHex),
      iterations,
      hash: "SHA-256",
    },
    key,
    256,
  );
  return toHex(bits);
}

async function verifyPassword(password: string, storedHash: string) {
  if (storedHash.startsWith("pbkdf2$")) {
    const [, iterationsText, saltHex, expected] = storedHash.split("$");
    const iterations = Number(iterationsText);
    if (!iterations || !saltHex || !expected) return false;
    const actual = await hashPasswordPbkdf2(password, saltHex, iterations);
    return actual === expected;
  }
  return storedHash === (await hashPassword(password));
}

function builtInAccounts(): LocalAccount[] {
  return [OWNER_ACCOUNT];
}

function isLocalBrowserHost() {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1";
}

/** Demo logins work only in the local app, never on the hosted Netlify site. */
export function isLocalDemoLoginEnabled() {
  return isLocalBrowserHost();
}

const LOCAL_DEMO_ACCOUNTS = [
  {
    id: "demo_test_local",
    email: "test.local@example.com",
    name: "Compte test local",
    password: "demo-demo",
  },
  {
    id: "demo_amine",
    email: "amine@exemple.local",
    name: "Compte exemple",
    password: "demo-demo",
  },
  {
    id: "demo_autre",
    email: "autre@exemple.local",
    name: "Autre compte",
    password: "demo-demo",
  },
] as const;

function isLocalDemoEmail(email: string) {
  return LOCAL_DEMO_ACCOUNTS.some((item) => item.email === email);
}

function readLocalSessionAccount(): LocalAccount | null {
  if (typeof window === "undefined") return null;
  const id = window.localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  return mergeBuiltInAccounts(readAccounts()).find((item) => item.id === id) || null;
}

async function seedLocalDemoAccounts() {
  const accounts = mergeBuiltInAccounts(readAccounts());
  for (const item of LOCAL_DEMO_ACCOUNTS) {
    const existing = accounts.find((account) => account.email === item.email);
    if (existing) {
      existing.id = item.id;
      existing.name = item.name;
      existing.passwordHash = await hashPassword(item.password);
      continue;
    }
    accounts.push({
      id: item.id,
      email: item.email,
      name: item.name,
      passwordHash: await hashPassword(item.password),
    });
  }
  writeAccounts(accounts);
}

function mergeBuiltInAccounts(accounts: LocalAccount[]) {
  const next = [...accounts];
  for (const builtIn of builtInAccounts()) {
    const index = next.findIndex((account) => account.email === builtIn.email);
    if (index === -1) next.push(builtIn);
    else next[index] = { ...builtIn };
  }
  return next;
}

export async function ensureDemoAccounts() {
  if (typeof window === "undefined") return;
  if (isLocalDemoLoginEnabled() || !hasHostedAuthConfig()) {
    await seedLocalDemoAccounts();
  }
  if (hasHostedAuthConfig()) {
    await syncHostedAccount();
  }
}

export function currentAccount(): LocalAccount | null {
  const local = readLocalSessionAccount();
  if (isLocalDemoLoginEnabled() && local && isLocalDemoEmail(local.email)) {
    return local;
  }
  if (hasHostedAuthConfig()) {
    const cached = readCachedAccount();
    if (!cached) return null;
    return { ...cached, passwordHash: "" };
  }
  return local;
}

export function currentUserId() {
  return currentAccount()?.id || "";
}

/** Only this signed-in account may start a live scrape. */
export const SCRAPE_OWNER_EMAIL = "aminechebaibi@gmail.com";

export function canLaunchScrape() {
  const email = currentAccount()?.email?.trim().toLowerCase() || "";
  return email === SCRAPE_OWNER_EMAIL;
}

async function loginLocalAccount(email: string, password: string) {
  await seedLocalDemoAccounts();
  const clean = email.trim().toLowerCase();
  const accounts = mergeBuiltInAccounts(readAccounts());
  writeAccounts(accounts);
  const account = accounts.find((item) => item.email === clean);
  if (!account || !(await verifyPassword(password, account.passwordHash))) {
    throw new Error("E-mail ou mot de passe incorrect.");
  }
  window.localStorage.setItem(SESSION_KEY, account.id);
  queueSupportSnapshotSync(account.id);
  window.dispatchEvent(new Event("offrescv-auth"));
  return account;
}

export async function registerAccount(email: string, password: string, name: string) {
  if (hasHostedAuthConfig() && !isLocalDemoLoginEnabled()) {
    return registerHostedAccount(email, password, name);
  }
  if (hasHostedAuthConfig() && isLocalDemoLoginEnabled() && !isLocalDemoEmail(email.trim().toLowerCase())) {
    return registerHostedAccount(email, password, name);
  }
  await ensureDemoAccounts();
  const clean = email.trim().toLowerCase();
  if (!clean || password.length < 6) throw new Error("Indiquez un e-mail et un mot de passe d'au moins 6 caractères.");
  const accounts = mergeBuiltInAccounts(readAccounts());
  if (accounts.some((item) => item.email === clean)) throw new Error("Cet e-mail a déjà un compte.");
  const account: LocalAccount = {
    id: `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    email: clean,
    name: name.trim() || clean,
    passwordHash: await hashPassword(password),
  };
  writeAccounts([...accounts, account]);
  window.localStorage.setItem(SESSION_KEY, account.id);
  queueSupportSnapshotSync(account.id);
  window.dispatchEvent(new Event("offrescv-auth"));
  return account;
}

export async function loginAccount(email: string, password: string) {
  const clean = email.trim().toLowerCase();
  if (isLocalDemoLoginEnabled() && isLocalDemoEmail(clean)) {
    return loginLocalAccount(clean, password);
  }
  if (hasHostedAuthConfig()) {
    return loginHostedAccount(email, password);
  }
  return loginLocalAccount(clean, password);
}

export function logoutAccount() {
  const local = readLocalSessionAccount();
  if (isLocalDemoLoginEnabled() && local && isLocalDemoEmail(local.email)) {
    window.localStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new Event("offrescv-auth"));
    return;
  }
  if (hasHostedAuthConfig()) {
    void logoutHostedAccount();
    return;
  }
  window.localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event("offrescv-auth"));
}

export function isHostedAuthEnabled() {
  return hasHostedAuthConfig();
}

async function syncHostedAccount() {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !user.email) {
    writeCachedAccount(null);
    window.dispatchEvent(new Event("offrescv-auth"));
    return null;
  }
  const account = await ensureHostedProfile(user.id, user.email, user.user_metadata?.name || user.email);
  writeCachedAccount(account);
  queueSupportSnapshotSync(account.id);
  window.dispatchEvent(new Event("offrescv-auth"));
  return { ...account, passwordHash: "" };
}

async function ensureHostedProfile(userId: string, email: string, fallbackName: string) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) throw new Error("Connexion hébergée indisponible.");
  const now = new Date().toISOString();
  const { data: existing, error: readError } = await supabase
    .from(PROFILE_TABLE)
    .select("id,email,name,role")
    .eq("id", userId)
    .maybeSingle();
  if (readError) throw new Error(readError.message);
  if (existing) {
    await supabase
      .from(PROFILE_TABLE)
      .update({ last_login_at: now, updated_at: now })
      .eq("id", userId);
    return {
      id: existing.id as string,
      email: existing.email as string,
      name: (existing.name as string) || fallbackName,
      role: ((existing.role as string) || "user") as "user" | "admin",
    };
  }
  const payload = {
    id: userId,
    email: email.toLowerCase(),
    name: fallbackName,
    role: "user",
    created_at: now,
    updated_at: now,
    last_login_at: now,
  };
  const { data: inserted, error: insertError } = await supabase
    .from(PROFILE_TABLE)
    .upsert(payload, { onConflict: "id" })
    .select("id,email,name,role")
    .single();
  if (insertError) throw new Error(insertError.message);
  return {
    id: inserted.id as string,
    email: inserted.email as string,
    name: inserted.name as string,
    role: ((inserted.role as string) || "user") as "user" | "admin",
  };
}

async function registerHostedAccount(email: string, password: string, name: string) {
  const clean = email.trim().toLowerCase();
  const cleanName = name.trim() || clean;
  if (!clean || password.length < 6) {
    throw new Error("Indiquez un e-mail et un mot de passe d'au moins 6 caractères.");
  }
  const supabase = getSupabaseBrowserClient();
  if (!supabase) throw new Error("Connexion hébergée indisponible.");
  const { error } = await supabase.auth.signUp({
    email: clean,
    password,
    options: { data: { name: cleanName } },
  });
  if (error) throw new Error(error.message);
  const login = await supabase.auth.signInWithPassword({ email: clean, password });
  if (login.error) throw new Error(login.error.message);
  window.localStorage.removeItem(SESSION_KEY);
  const account = await syncHostedAccount();
  if (!account) throw new Error("Impossible de finaliser la création du compte.");
  return account;
}

async function loginHostedAccount(email: string, password: string) {
  const clean = email.trim().toLowerCase();
  const supabase = getSupabaseBrowserClient();
  if (!supabase) throw new Error("Connexion hébergée indisponible.");
  const { error } = await supabase.auth.signInWithPassword({ email: clean, password });
  if (error) throw new Error("E-mail ou mot de passe incorrect.");
  window.localStorage.removeItem(SESSION_KEY);
  const account = await syncHostedAccount();
  if (!account) throw new Error("Connexion impossible.");
  return account;
}

async function logoutHostedAccount() {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  await supabase.auth.signOut();
  writeCachedAccount(null);
  window.dispatchEvent(new Event("offrescv-auth"));
}

export type SupportSnapshot = {
  resume_profiles_count: number;
  saved_jobs_count: number;
  selected_jobs_count: number;
  manual_jobs_count: number;
  letters_count: number;
  updated_at: string;
};

export type SupportUserRow = {
  id: string;
  email: string;
  name: string;
  role: "user" | "admin";
  created_at: string;
  last_login_at: string | null;
  support_snapshots: SupportSnapshot[] | null;
};

export async function listSupportUsers() {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) throw new Error("Supabase n'est pas configuré.");
  const { data, error } = await supabase
    .from(PROFILE_TABLE)
    .select(
      "id,email,name,role,created_at,last_login_at,support_snapshots(resume_profiles_count,saved_jobs_count,selected_jobs_count,manual_jobs_count,letters_count,updated_at)",
    )
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []) as SupportUserRow[];
}
