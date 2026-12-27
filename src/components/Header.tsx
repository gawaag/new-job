"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSitePrefs } from "@/components/SitePrefs";
import { currentAccount, ensureDemoAccounts, logoutAccount, type LocalAccount } from "@/lib/client-auth";

export function Header() {
  const pathname = usePathname() || "/";
  const { t, lang, theme, setLang, setTheme } = useSitePrefs();
  const [account, setAccount] = useState<LocalAccount | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { href: "/dashboard/", label: t("navDashboard"), match: (path: string) => path.startsWith("/dashboard") },
    { href: "/tableau/", label: t("navJobs"), match: (path: string) => path.startsWith("/tableau") || path.startsWith("/offre") },
    { href: "/mon-cv/", label: t("navCv"), match: (path: string) => path.startsWith("/mon-cv") },
    { href: "/formation/", label: t("navTraining"), match: (path: string) => path.startsWith("/formation") },
    { href: "/bots/", label: t("navSearch"), match: (path: string) => path.startsWith("/bots") },
    ...(account?.role === "admin"
      ? [{ href: "/admin/", label: t("navSupport"), match: (path: string) => path.startsWith("/admin") }]
      : []),
  ];

  useEffect(() => {
    ensureDemoAccounts().then(() => setAccount(currentAccount()));
    const sync = () => setAccount(currentAccount());
    window.addEventListener("offrescv-auth", sync);
    return () => window.removeEventListener("offrescv-auth", sync);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 1101px)");
    const onResize = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      document.body.classList.remove("menu-open");
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [menuOpen]);

  function logout() {
    logoutAccount();
    window.location.href = "/";
  }

  const tools = (
    <div className="header-tools">
      <button
        type="button"
        className="theme-toggle"
        aria-label={theme === "dark" ? t("themeToLight") : t("themeToDark")}
        title={theme === "dark" ? t("themeToLight") : t("themeToDark")}
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      >
        {theme === "dark" ? (
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="12" cy="12" r="4" fill="currentColor" />
            <path
              d="M12 3v2.2M12 18.8V21M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M3 12h2.2M18.8 12H21M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M15.2 3.2A8.8 8.8 0 1 0 20.8 15 7 7 0 0 1 15.2 3.2Z"
              fill="currentColor"
            />
          </svg>
        )}
      </button>
      <div className="lang-toggle" role="group" aria-label={t("langLabel")}>
        <span className="header-tools-label">{t("langLabel")}</span>
        <button type="button" aria-pressed={lang === "fr"} onClick={() => setLang("fr")}>
          {t("langFr")}
        </button>
        <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
          {t("langEn")}
        </button>
      </div>
    </div>
  );

  return (
    <header className="site-header">
      <div className="wrap header-bar">
        <Link className="brand" href="/">
          <img className="brand-logo" src="/logo.png" alt="" width={48} height={48} />
          New Job
        </Link>
        <nav className="nav nav-pill" aria-label={t("navMain")}>
          {navLinks.map((item) => (
            <Link key={item.href} href={item.href} aria-current={item.match(pathname) ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-end">
          <div className="nav-actions">
            {account ? (
              <>
                <span className="muted account-name">{account.name}</span>
                <button className="btn secondary" type="button" onClick={logout}>
                  {t("logout")}
                </button>
              </>
            ) : (
              <>
                <Link href="/connexion/">{t("login")}</Link>
                <Link className="btn" href="/inscription/">
                  {t("register")}
                </Link>
              </>
            )}
          </div>
          {tools}
        </div>
        <button
          className="burger"
          type="button"
          aria-controls="mobile-menu"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
      <div className={`menu${menuOpen ? " is-open" : ""}`} id="mobile-menu" inert={!menuOpen}>
        <nav className="menu-links" aria-label={t("navMobile")}>
          {navLinks.map((item, index) => (
            <Link key={item.href} href={item.href} style={{ ["--i" as string]: index }}>
              {item.label}
            </Link>
          ))}
          {account ? (
            <button className="btn secondary" type="button" style={{ ["--i" as string]: 5 }} onClick={logout}>
              {t("logout")}
            </button>
          ) : (
            <>
              <Link href="/connexion/" style={{ ["--i" as string]: 5 }}>
                {t("login")}
              </Link>
              <Link className="btn" href="/inscription/" style={{ ["--i" as string]: 6 }}>
                {t("register")}
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
