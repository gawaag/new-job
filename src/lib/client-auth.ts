export type LocalAccount = {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
};

const ACCOUNTS_KEY = "offrescv.accounts";
const SESSION_KEY = "offrescv.session";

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

async function hashPassword(password: string) {
  const data = new TextEncoder().encode(`offrescv:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function ensureDemoAccounts() {
  if (typeof window === "undefined") return;
  const accounts = readAccounts();
  const needed = [
    { email: "amine@exemple.local", name: "Amine Chebaibi", password: "demo-demo" },
    { email: "autre@exemple.local", name: "Autre compte", password: "demo-demo" },
  ];
  let changed = false;
  for (const item of needed) {
    if (accounts.some((account) => account.email === item.email)) continue;
    accounts.push({
      id: `demo_${item.email.split("@")[0]}`,
      email: item.email,
      name: item.name,
      passwordHash: await hashPassword(item.password),
    });
    changed = true;
  }
  if (changed) writeAccounts(accounts);
}

export function currentAccount(): LocalAccount | null {
  if (typeof window === "undefined") return null;
  const id = window.localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  return readAccounts().find((item) => item.id === id) || null;
}

export function currentUserId() {
  return currentAccount()?.id || "";
}

export async function registerAccount(email: string, password: string, name: string) {
  await ensureDemoAccounts();
  const clean = email.trim().toLowerCase();
  if (!clean || password.length < 6) throw new Error("Indiquez un e-mail et un mot de passe d'au moins 6 caractères.");
  const accounts = readAccounts();
  if (accounts.some((item) => item.email === clean)) throw new Error("Cet e-mail a déjà un compte.");
  const account: LocalAccount = {
    id: `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    email: clean,
    name: name.trim() || clean,
    passwordHash: await hashPassword(password),
  };
  writeAccounts([...accounts, account]);
  window.localStorage.setItem(SESSION_KEY, account.id);
  window.dispatchEvent(new Event("offrescv-auth"));
  return account;
}

export async function loginAccount(email: string, password: string) {
  await ensureDemoAccounts();
  const clean = email.trim().toLowerCase();
  const account = readAccounts().find((item) => item.email === clean);
  if (!account || account.passwordHash !== (await hashPassword(password))) {
    throw new Error("E-mail ou mot de passe incorrect.");
  }
  window.localStorage.setItem(SESSION_KEY, account.id);
  window.dispatchEvent(new Event("offrescv-auth"));
  return account;
}

export function logoutAccount() {
  window.localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event("offrescv-auth"));
}
