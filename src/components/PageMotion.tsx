"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const REVEAL_SELECTOR = [
  ".card",
  ".lh-course-card",
  ".job",
  ".job-card",
  ".stat-card",
  ".preview-job",
  ".preview-cv",
  ".formation-card",
  ".nested-card",
  ".kanban-col",
  ".accordion",
  ".hero h1",
  ".hero .lead",
  ".hero .eyebrow",
  ".hero .toolbar",
].join(",");

export function PageMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      document.querySelectorAll(REVEAL_SELECTOR).forEach((node) => node.classList.add("is-in"));
      return;
    }

    const nodes = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));
    nodes.forEach((node, index) => {
      node.setAttribute("data-reveal", "");
      node.style.setProperty("--d", `${Math.min(index, 8) * 70}ms`);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    nodes.forEach((node) => observer.observe(node));
    const fallback = window.setTimeout(() => {
      nodes.forEach((node) => node.classList.add("is-in"));
    }, 1400);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, [pathname]);

  return null;
}
