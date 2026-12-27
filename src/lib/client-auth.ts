export type LocalAccount = {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
};

const ACCOUNTS_KEY = "offrescv.accounts";
const SESSION_KEY = "offrescv.session";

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
  const accounts = mergeBuiltInAccounts(readAccounts());
  const needed = [
    { email: "amine@exemple.local", name: "Amine Chebaibi", password: "demo-demo" },
    { email: "autre@exemple.local", name: "Autre compte", password: "demo-demo" },
  ];
  for (const item of needed) {
    if (accounts.some((account) => account.email === item.email)) continue;
    accounts.push({
      id: `demo_${item.email.split("@")[0]}`,
      email: item.email,
      name: item.name,
      passwordHash: await hashPassword(item.password),
    });
  }
  writeAccounts(accounts);
}

export function currentAccount(): LocalAccount | null {
  if (typeof window === "undefined") return null;
  const id = window.localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  return mergeBuiltInAccounts(readAccounts()).find((item) => item.id === id) || null;
}

export function currentUserId() {
  return currentAccount()?.id || "";
}

export async function registerAccount(email: string, password: string, name: string) {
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
  window.dispatchEvent(new Event("offrescv-auth"));
  return account;
}

export async function loginAccount(email: string, password: string) {
  await ensureDemoAccounts();
  const clean = email.trim().toLowerCase();
  const accounts = mergeBuiltInAccounts(readAccounts());
  writeAccounts(accounts);
  const account = accounts.find((item) => item.email === clean);
  if (!account || !(await verifyPassword(password, account.passwordHash))) {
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
