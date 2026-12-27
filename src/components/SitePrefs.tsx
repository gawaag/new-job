"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { copyFor, type SiteCopyKey, type SiteLang } from "@/lib/site-i18n";
import {
  loadSiteAccent,
  loadSiteLang,
  loadSiteTheme,
  restoreSitePrefs,
  saveSiteAccent,
  saveSiteLang,
  saveSiteTheme,
  type SiteAccentId,
  type SiteTheme,
} from "@/lib/site-prefs";

type SitePrefsValue = {
  lang: SiteLang;
  theme: SiteTheme;
  accentId: SiteAccentId;
  accentHex: string;
  t: (key: SiteCopyKey) => string;
  setLang: (lang: SiteLang) => void;
  setTheme: (theme: SiteTheme) => void;
  setAccent: (id: SiteAccentId, customHex?: string) => void;
};

const SitePrefsContext = createContext<SitePrefsValue | null>(null);

export function SitePrefsProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<SiteLang>("fr");
  const [theme, setThemeState] = useState<SiteTheme>("light");
  const [accentId, setAccentId] = useState<SiteAccentId>("encre");
  const [accentHex, setAccentHex] = useState("#111111");

  useEffect(() => {
    restoreSitePrefs();
    const sync = () => {
      const nextLang = loadSiteLang();
      const nextTheme = loadSiteTheme();
      const nextAccent = loadSiteAccent();
      setLangState(nextLang);
      setThemeState(nextTheme);
      setAccentId(nextAccent.id);
      setAccentHex(nextAccent.hex);
    };
    sync();
    window.addEventListener("offrescv-prefs", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("offrescv-prefs", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const value = useMemo<SitePrefsValue>(
    () => ({
      lang,
      theme,
      accentId,
      accentHex,
      t: (key) => copyFor(lang)[key],
      setLang: (next) => {
        saveSiteLang(next);
        setLangState(next);
      },
      setTheme: (next) => {
        saveSiteTheme(next);
        setThemeState(next);
      },
      setAccent: (id, customHex) => {
        saveSiteAccent(id, customHex);
        const next = loadSiteAccent();
        setAccentId(next.id);
        setAccentHex(next.hex);
      },
    }),
    [lang, theme, accentId, accentHex],
  );

  return <SitePrefsContext.Provider value={value}>{children}</SitePrefsContext.Provider>;
}

export function useSitePrefs() {
  const value = useContext(SitePrefsContext);
  if (!value) {
    return {
      lang: "fr" as SiteLang,
      theme: "light" as SiteTheme,
      accentId: "encre" as SiteAccentId,
      accentHex: "#111111",
      t: (key: SiteCopyKey) => copyFor("fr")[key],
      setLang: () => undefined,
      setTheme: () => undefined,
      setAccent: () => undefined,
    };
  }
  return value;
}

export function SiteFooter() {
  const { t } = useSitePrefs();
  return <footer className="footer wrap">{t("footer")}</footer>;
}

export function PageIntro({
  title,
  lead,
  eyebrow = true,
}: {
  title: SiteCopyKey;
  lead?: SiteCopyKey;
  eyebrow?: boolean;
}) {
  const { t } = useSitePrefs();
  return (
    <>
      {eyebrow ? <p className="eyebrow">New Job</p> : null}
      <h1>{t(title)}</h1>
      {lead ? <p className="lead">{t(lead)}</p> : null}
    </>
  );
}

export function CopyText({ k, className }: { k: SiteCopyKey; className?: string }) {
  const { t } = useSitePrefs();
  return <span className={className}>{t(k)}</span>;
}
