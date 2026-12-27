import type { SiteLang } from "./site-i18n";

export type SiteTheme = "light" | "dark";
export type SiteAccentId = "encre" | "foret" | "ocean" | "bordeaux" | "ambre" | "custom";

export const SITE_ACCENTS: Array<{ id: Exclude<SiteAccentId, "custom">; hex: string; labelKey: "colorInk" | "colorForest" | "colorOcean" | "colorWine" | "colorAmber" }> = [
  { id: "encre", hex: "#111111", labelKey: "colorInk" },
  { id: "foret", hex: "#1c3d32", labelKey: "colorForest" },
  { id: "ocean", hex: "#1e4d6b", labelKey: "colorOcean" },
  { id: "bordeaux", hex: "#6b2d3c", labelKey: "colorWine" },
  { id: "ambre", hex: "#9a3412", labelKey: "colorAmber" },
];

const LANG_KEY = "offrescv.siteLang";
const THEME_KEY = "offrescv.siteTheme";
const ACCENT_KEY = "offrescv.siteAccent";
const CUSTOM_KEY = "offrescv.siteAccentCustom";

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n) || full.length !== 6) return { r: 17, g: 17, b: 17 };
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function luminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const toLin = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function mix(hex: string, toward: string, amount: number) {
  const a = hexToRgb(hex);
  const b = hexToRgb(toward);
  const ch = (x: number, y: number) => Math.round(x + (y - x) * amount);
  return `#${[ch(a.r, b.r), ch(a.g, b.g), ch(a.b, b.b)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

export function loadSiteLang(): SiteLang {
  if (typeof window === "undefined") return "fr";
  return window.localStorage.getItem(LANG_KEY) === "en" ? "en" : "fr";
}

export function loadSiteTheme(): SiteTheme {
  if (typeof window === "undefined") return "light";
  return window.localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
}

export function loadSiteAccent(): { id: SiteAccentId; hex: string } {
  if (typeof window === "undefined") return { id: "encre", hex: "#111111" };
  const id = window.localStorage.getItem(ACCENT_KEY) as SiteAccentId | null;
  const custom = window.localStorage.getItem(CUSTOM_KEY) || "#1e4d6b";
  if (id === "custom") return { id, hex: custom };
  const preset = SITE_ACCENTS.find((item) => item.id === id);
  if (preset) return { id: preset.id, hex: preset.hex };
  return { id: "encre", hex: "#111111" };
}

export function applySiteLook(theme: SiteTheme, accentHex: string, accentId: SiteAccentId) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.setAttribute("data-accent", accentId);
  const base = accentId === "encre" ? (theme === "dark" ? "#f4f4f4" : "#111111") : accentHex;
  const shown = theme === "dark" && accentId !== "encre" && luminance(base) < 0.35 ? mix(base, "#ffffff", 0.42) : base;
  const ink = luminance(shown) > 0.55 ? "#111111" : "#fcfcfc";
  root.style.setProperty("--accent", shown);
  root.style.setProperty("--brand", shown);
  root.style.setProperty("--brand-dark", shown);
  root.style.setProperty("--inverse", shown);
  root.style.setProperty("--inverse-ink", ink);
  root.style.setProperty("--accent-ink", ink);
}

export function saveSiteLang(lang: SiteLang) {
  window.localStorage.setItem(LANG_KEY, lang);
  document.documentElement.lang = lang;
  window.dispatchEvent(new Event("offrescv-prefs"));
}

export function saveSiteTheme(theme: SiteTheme) {
  window.localStorage.setItem(THEME_KEY, theme);
  applySiteLook(theme, "#111111", "encre");
  window.dispatchEvent(new Event("offrescv-prefs"));
}

export function saveSiteAccent(id: SiteAccentId, customHex?: string) {
  window.localStorage.setItem(ACCENT_KEY, id);
  if (id === "custom" && customHex) window.localStorage.setItem(CUSTOM_KEY, customHex);
  const accent = loadSiteAccent();
  applySiteLook(loadSiteTheme(), accent.hex, accent.id);
  window.dispatchEvent(new Event("offrescv-prefs"));
}

export function restoreSitePrefs() {
  const theme = loadSiteTheme();
  const lang = loadSiteLang();
  document.documentElement.lang = lang;
  applySiteLook(theme, "#111111", "encre");
}
