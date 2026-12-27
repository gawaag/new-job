"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSitePrefs } from "@/components/SitePrefs";

export function FormationNav() {
  const pathname = usePathname() || "/formation/";
  const { t } = useSitePrefs();
  const links = [
    { href: "/formation/", label: t("trainingCourses"), match: (path: string) => path === "/formation" || path === "/formation/" },
    { href: "/formation/parcours/", label: t("trainingPath"), match: (path: string) => path.startsWith("/formation/parcours") },
    { href: "/formation/bibliotheque/", label: t("trainingLibrary"), match: (path: string) => path.startsWith("/formation/bibliotheque") },
  ];
  return (
    <nav className="lh-tabs" aria-label={t("navTraining")}>
      {links.map((item) => (
        <Link key={item.href} href={item.href} className={item.match(pathname) ? "active" : ""}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function FormationCrumbs({ items }: { items: Array<{ href?: string; label: string }> }) {
  return (
    <p className="lh-crumbs">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`}>
          {index > 0 ? <span aria-hidden="true"> / </span> : null}
          {item.href ? <Link href={item.href}>{item.label}</Link> : <span>{item.label}</span>}
        </span>
      ))}
    </p>
  );
}
