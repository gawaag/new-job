"use client";

import { useState } from "react";
import { TEMPLATE_CATALOG, TEMPLATE_GROUPS, getVariant } from "@/lib/cv-catalog";
import type { TemplateGroup } from "@/lib/types";

export function CvThemePicker({
  template,
  onPick,
  compact = false,
}: {
  template: string;
  onPick: (templateId: string, color: string) => void;
  compact?: boolean;
}) {
  const [group, setGroup] = useState<TemplateGroup | "tous">("tous");
  const current = getVariant(template);
  const items = TEMPLATE_CATALOG.filter((item) => group === "tous" || item.group === group);

  return (
    <div className={`cv-theme-picker${compact ? " is-compact" : ""}`}>
      <div className="cv-theme-picker-head">
        <h2>Thème du CV</h2>
        <p className="muted">Ces choix changent le style du CV. Ils ne changent pas les couleurs du site.</p>
        <p className="muted">Thème actuel : {current.label}</p>
      </div>
      <div className="toolbar" role="group" aria-label="Familles de thèmes du CV">
        <button type="button" className={`btn secondary ${group === "tous" ? "active-template" : ""}`} onClick={() => setGroup("tous")}>
          Tous
        </button>
        {TEMPLATE_GROUPS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn secondary ${group === item.id ? "active-template" : ""}`}
            onClick={() => setGroup(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="template-gallery" role="listbox" aria-label="Thèmes du CV">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            role="option"
            aria-selected={template === item.id}
            className={`template-card ${template === item.id ? "active-template" : ""}`}
            onClick={() => onPick(item.id, item.color)}
          >
            <span className="template-swatch" style={{ background: item.color }} />
            <strong>{item.label}</strong>
            <span className="muted">{item.hint}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
