import { getVariant, TEMPLATE_BLOCKS, type TemplateVariant } from "./cv-catalog";
import { labelsFor, translateContract, translateResume } from "./cv-i18n";
import {
  blockFilled,
  formatExperienceDates,
  formatFormationDates,
  fullName,
  joinVisible,
  normalizeResume,
  blockStyleFor,
} from "./resume";
import type { ResumeBlockId, ResumeData, ResumeTheme } from "./types";

export type DateStyle = "month-year" | "year";
export type DetailStyle = "ats" | "detailed";

function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function visible(data: ResumeData, theme: ResumeTheme, id: ResumeBlockId) {
  if (theme.hiddenBlocks.includes(id)) return false;
  return blockFilled(data, id);
}

function photoHtml(data: ResumeData, theme: ResumeTheme, variant: TemplateVariant) {
  if (!data.identite.photo_url || !theme.photoVisible) return "";
  const shape = theme.photoShape || variant.photo || "circle";
  const ring = variant.photoRing ? " photo-ring" : "";
  const fit = theme.photoFit === "contain" ? "contain" : "cover";
  const gap = Number.isFinite(theme.photoGap) ? theme.photoGap : 14;
  return `<div class="cv-photo photo-${shape}${ring} photo-align-${theme.photoAlign} photo-fit-${fit}" data-select="photo" style="--photo-scale:${theme.photoScale};--photo-x:${theme.photoX}%;--photo-y:${theme.photoY}%;--photo-size:${theme.photoSize}px;--photo-fit:${fit};margin-bottom:${gap}px"><img src="${esc(data.identite.photo_url)}" alt="" /></div>`;
}

export const SIDEBAR_BLOCKS: ResumeBlockId[] = ["competences", "langues", "atouts", "centres_interet", "certifications"];

function isFilled(data: ResumeData, theme: ResumeTheme, id: ResumeBlockId) {
  if (theme.hiddenBlocks.includes(id)) return false;
  return blockFilled(data, id);
}

export function visibleColumnBlocks(data: ResumeData, theme: ResumeTheme, id: ResumeBlockId): ResumeBlockId[] {
  const variant = getVariant(theme.template);
  const filled = (block: ResumeBlockId) => isFilled(data, theme, block);
  if (variant.engine === "sidebar-left" || variant.engine === "sidebar-right") {
    const identityOnMain = variant.look === "pastel" || variant.look === "elegant";
    const side: ResumeBlockId[] = [];
    if (!identityOnMain) {
      if (filled("identite")) side.push("identite");
      if (filled("contact")) side.push("contact");
    }
    for (const block of theme.blockOrder) {
      if (SIDEBAR_BLOCKS.includes(block) && filled(block) && !side.includes(block)) side.push(block);
    }
    if (side.includes(id)) return side;
    const main: ResumeBlockId[] = [];
    if (identityOnMain && filled("identite")) main.push("identite");
    for (const block of theme.blockOrder) {
      if (block === "identite" || block === "contact") continue;
      if (!SIDEBAR_BLOCKS.includes(block) && filled(block)) main.push(block);
    }
    return main;
  }
  return theme.blockOrder.filter((block) => filled(block));
}

function styleBlock(html: string, theme: ResumeTheme, id: ResumeBlockId) {
  if (!html) return "";
  const style = blockStyleFor(theme, id);
  const font = style.fontSize ? `font-size:${style.fontSize}px;` : "";
  const marginTop = style.valign === "top" ? `${style.marginTop}px` : "auto";
  const marginBottom = style.valign === "middle" ? "auto" : `${style.marginBottom}px`;
  const extraTop = style.valign === "bottom" ? 28 : style.valign === "middle" ? 16 : 0;
  const extraBottom = style.valign === "middle" ? 16 : 0;
  const padTop = style.padding + extraTop + (style.valign === "top" ? 0 : style.marginTop);
  const padBottom = style.padding + extraBottom;
  const css = `margin-top:${marginTop};margin-bottom:${marginBottom};padding:${style.padding}px;padding-top:${padTop}px;padding-bottom:${padBottom}px;text-align:${style.align};line-height:${Math.max(1.35, style.lineHeight)};${font}`;
  return html.replace(/<section /g, `<section data-align="${style.align}" data-valign="${style.valign}" style="${css}" `);
}

function identityExtras(data: ResumeData, lang: ResumeTheme["lang"]) {
  const labels = labelsFor(lang);
  return joinVisible([
    data.identite.age ? `${data.identite.age} ${labels.yearsOld}` : "",
    data.identite.date_naissance,
    data.identite.permis,
    data.identite.nationalite,
  ]);
}

function contactBits(data: ResumeData) {
  const city = joinVisible([data.contact.code_postal, data.contact.ville, data.contact.pays], " ");
  return [
    data.contact.telephone,
    data.contact.email,
    data.contact.adresse,
    city,
    data.contact.linkedin,
    data.contact.portfolio,
    data.contact.github,
  ].filter(Boolean);
}

function jobTitleLine(item: ResumeData["experiences"][number], detail: DetailStyle, lang: ResumeTheme["lang"]) {
  const head = joinVisible([item.poste, item.entreprise], " – ");
  if (detail === "ats") return head;
  const contract = joinVisible([item.secteur, translateContract(item.type_contrat, lang)], " · ");
  const withMeta = contract ? `${head} (${contract})` : head;
  return joinVisible([withMeta, item.ville], " · ");
}

function renderExperiences(data: ResumeData, variant: TemplateVariant, lang: ResumeTheme["lang"]) {
  const items = data.experiences.filter((item) => item.poste || item.entreprise);
  if (!items.length) return "";
  const labels = labelsFor(lang);
  const jobs = items
    .map((item) => {
      const dates = formatExperienceDates(item, variant.dateStyle, lang);
      const title = jobTitleLine(item, variant.detail, lang);
      const missions = [...item.missions, ...item.resultats].filter(Boolean);
      const head =
        variant.detail === "ats"
          ? `<div class="cv-job-head"><strong>${esc(joinVisible([title, dates], " | "))}</strong></div>`
          : `<div class="cv-job-head"><strong>${esc(title)}</strong>${dates ? `<span>${esc(dates)}</span>` : ""}</div>`;
      return `<article class="cv-job">${head}${
        missions.length ? `<ul>${missions.map((line, missionIndex) => `<li data-field="mission" data-exp="${data.experiences.indexOf(item)}" data-mission="${missionIndex}">${esc(line)}</li>`).join("")}</ul>` : ""
      }</article>`;
    })
    .join("");
  return `<section class="cv-block" data-block="experiences">${heading(labels.experiences, "experiences", variant)}<div class="cv-timeline">${jobs}</div></section>`;
}

function renderFormations(data: ResumeData, lang: ResumeTheme["lang"], variant: TemplateVariant) {
  const items = data.formations.filter((item) => item.diplome || item.etablissement);
  if (!items.length) return "";
  const labels = labelsFor(lang);
  const rows = items
    .map((item) => {
      const dates = formatFormationDates(item);
      const line = joinVisible([item.diplome, item.etablissement, item.ville], " · ");
      return `<article class="cv-job"><div class="cv-job-head"><strong>${esc(line)}</strong>${
        dates ? `<span>${esc(dates)}</span>` : ""
      }</div>${item.mention_ou_details ? `<p class="cv-meta">${esc(item.mention_ou_details)}</p>` : ""}</article>`;
    })
    .join("");
  return `<section class="cv-block" data-block="formations">${heading(labels.formations, "formations", variant)}<div class="cv-timeline">${rows}</div></section>`;
}

const BLOCK_ICONS: Partial<Record<ResumeBlockId, string>> = {
  accroche: "◎",
  experiences: "▣",
  formations: "▤",
  competences: "◆",
  langues: "◉",
  certifications: "◈",
  atouts: "★",
  centres_interet: "♡",
};

function heading(title: string, id: ResumeBlockId, variant?: TemplateVariant) {
  if (variant?.compact) return `<h2>${title}</h2>`;
  const icon = BLOCK_ICONS[id] ? `<span class="cv-ico" aria-hidden="true">${BLOCK_ICONS[id]}</span>` : "";
  return `<h2>${icon}${title}</h2>`;
}

function renderList(title: string, id: ResumeBlockId, values: string[], variant: TemplateVariant) {
  if (!values.length) return "";
  if (variant.skillStyle === "bars" && id === "competences") {
    return `<section class="cv-block" data-block="${id}">${heading(title, id, variant)}<div class="cv-bars">${values
      .map((item) => {
        const level = item.split(" · ")[1] || "";
        const known = /expert|avancé|avance|courant|bilingue/i.test(level)
          ? 88
          : /interm|opérationnel|operationnel/i.test(level)
            ? 64
            : /début|debut|notion/i.test(level)
              ? 38
              : 0;
        return `<div class="cv-bar"><span>${esc(item)}</span>${known ? `<i style="width:${known}%"></i>` : ""}</div>`;
      })
      .join("")}</div></section>`;
  }
  if (
    variant.skillStyle !== "list" &&
    (id === "competences" || id === "centres_interet" || id === "atouts")
  ) {
    return `<section class="cv-block" data-block="${id}">${heading(title, id, variant)}<div class="cv-badges">${values
      .map((item) => `<span>${esc(item)}</span>`)
      .join("")}</div></section>`;
  }
  return `<section class="cv-block" data-block="${id}">${heading(title, id, variant)}<ul class="cv-plain">${values
    .map((item) => `<li>${esc(item)}</li>`)
    .join("")}</ul></section>`;
}

function renderBlock(data: ResumeData, theme: ResumeTheme, variant: TemplateVariant, id: ResumeBlockId) {
  if (!visible(data, theme, id)) return "";
  return styleBlock(renderBlockInner(data, theme, variant, id), theme, id);
}

function renderBlockInner(data: ResumeData, theme: ResumeTheme, variant: TemplateVariant, id: ResumeBlockId) {
  const labels = labelsFor(theme.lang);
  if (id === "accroche") {
    return `<section class="cv-block" data-block="accroche">${heading(labels.profile, "accroche", variant)}<p data-field="accroche" contenteditable="true">${esc(data.identite.accroche)}</p></section>`;
  }
  if (id === "experiences") return renderExperiences(data, variant, theme.lang);
  if (id === "formations") return renderFormations(data, theme.lang, variant);
  if (id === "competences") {
    return renderList(
      labels.competences,
      id,
      data.competences.map((item) => joinVisible([item.nom, item.niveau], " · ")).filter(Boolean),
      variant,
    );
  }
  if (id === "langues") {
    return renderList(
      labels.langues,
      id,
      data.langues.map((item) => joinVisible([item.langue, item.niveau], " : ")).filter(Boolean),
      variant,
    );
  }
  if (id === "certifications") return renderList(labels.certifications, id, data.certifications, variant);
  if (id === "atouts") return renderList(labels.atouts, id, data.atouts, variant);
  if (id === "centres_interet") return renderList(labels.interests, id, data.centres_interet, variant);
  if (id === "projets") {
    const items = data.projets.filter((item) => item.nom || item.description);
    if (!items.length) return "";
    return `<section class="cv-block" data-block="projets"><h2>${labels.projets}</h2>${items
      .map((item) => `<p><strong>${esc(item.nom)}</strong>${item.description ? ` — ${esc(item.description)}` : ""}</p>`)
      .join("")}</section>`;
  }
  if (id === "references") {
    const items = data.references.filter((item) => item.nom || item.contact);
    if (!items.length) return "";
    return `<section class="cv-block" data-block="references"><h2>${labels.references}</h2>${items
      .map((item) => `<p>${esc(joinVisible([item.nom, item.poste, item.contact], " · "))}</p>`)
      .join("")}</section>`;
  }
  if (id === "blocs_custom") {
    return data.blocs_custom
      .filter((item) => item.titre || item.contenu)
      .map((item) => `<section class="cv-block extra" data-block="blocs_custom">${item.titre ? `<h2>${esc(item.titre)}</h2>` : ""}<p>${esc(item.contenu)}</p></section>`)
      .join("");
  }
  return "";
}

function orderedBlocks(data: ResumeData, theme: ResumeTheme, variant: TemplateVariant, ids?: ResumeBlockId[]) {
  const source = ids
    ? [...theme.blockOrder.filter((id) => ids.includes(id)), ...ids.filter((id) => !theme.blockOrder.includes(id))]
    : theme.blockOrder;
  const order = source.filter((id) => id !== "identite" && id !== "contact");
  return order.map((id) => renderBlock(data, theme, variant, id)).join("");
}

function headerIdentity(data: ResumeData, theme: ResumeTheme) {
  const labels = labelsFor(theme.lang);
  const name = esc(fullName(data) || labels.candidate);
  const title = data.identite.titre_poste ? `<p data-field="title" contenteditable="true">${esc(data.identite.titre_poste)}</p>` : "";
  const extra = identityExtras(data, theme.lang);
  return `<section class="cv-block cv-identity" data-block="identite"><h1 data-field="name" contenteditable="true">${name}</h1>${title}${extra ? `<p class="cv-meta">${esc(extra)}</p>` : ""}</section>`;
}

function contactHtml(contact: string[]) {
  if (!contact.length) return "";
  return `<section class="cv-block cv-contact" data-block="contact"><p>${contact.map(esc).join("<br/>")}</p></section>`;
}

function renderEngine(data: ResumeData, theme: ResumeTheme, variant: TemplateVariant) {
  const contact = contactBits(data);
  const photo = photoHtml(data, theme, variant);
  const sideIds = SIDEBAR_BLOCKS;
  if (variant.engine === "sidebar-left" || variant.engine === "sidebar-right") {
    const identityOnMain = variant.look === "pastel" || variant.look === "elegant";
    const sideIdentity = identityOnMain ? "" : styleBlock(headerIdentity(data, theme), theme, "identite");
    const sideContact = identityOnMain ? "" : styleBlock(contactHtml(contact), theme, "contact");
    const side = `<aside class="side">${photo}${sideIdentity}${sideContact}${orderedBlocks(data, theme, variant, sideIds)}</aside>`;
    const main = `<div class="main">${identityOnMain ? styleBlock(headerIdentity(data, theme), theme, "identite") : ""}${orderedBlocks(
      data,
      theme,
      variant,
      theme.blockOrder.filter((id) => !sideIds.includes(id)),
    )}</div>`;
    return `<article class="sheet engine-${variant.engine} look-${variant.look}">${variant.engine === "sidebar-left" ? side + main : main + side}</article>`;
  }
  if (variant.engine === "top-header") {
    return `<article class="sheet engine-top-header look-${variant.look}"><header class="banner"><div>${styleBlock(headerIdentity(data, theme), theme, "identite")}${
      contact.length ? styleBlock(`<section class="cv-block cv-contact" data-block="contact"><p>${contact.map(esc).join(" · ")}</p></section>`, theme, "contact") : ""
    }</div>${photo}</header><div class="body"><div>${orderedBlocks(
      data,
      theme,
      variant,
      theme.blockOrder.filter((id) => !sideIds.includes(id)),
    )}</div><aside>${orderedBlocks(data, theme, variant, sideIds)}</aside></div></article>`;
  }
  if (variant.engine === "timeline") {
    return `<article class="sheet engine-timeline look-${variant.look}"><header class="hero">${photo}<div>${styleBlock(headerIdentity(data, theme), theme, "identite")}${
      contact.length ? styleBlock(contactHtml(contact), theme, "contact") : ""
    }</div></header><div class="timeline">${orderedBlocks(data, theme, variant)}</div></article>`;
  }
  return `<article class="sheet engine-single-column look-${variant.look}">${styleBlock(headerIdentity(data, theme), theme, "identite")}${
    contact.length ? styleBlock(contactHtml(contact), theme, "contact") : ""
  }<div class="rule"></div>${orderedBlocks(data, theme, variant)}</article>`;
}

export function render(data: ResumeData, theme: ResumeTheme) {
  const variant = getVariant(theme.template);
  const prepared = translateResume(data, theme.lang);
  return renderEngine(prepared, { ...theme, color: theme.color || variant.color }, variant);
}

export type CvAppearance = "light" | "dark";

export function sheetCss(theme: ResumeTheme, opts?: { page?: boolean; appearance?: CvAppearance }) {
  const variant = getVariant(theme.template);
  const color = theme.color || variant.color;
  const pad = variant.compact ? "10mm" : "12mm";
  const dark = opts?.appearance === "dark";
  const paper = dark ? "#141414" : variant.paper;
  const ink = dark ? "#f4f4f4" : variant.ink;
  const meta = dark || variant.look === "noir" ? "#cbd5e1" : "#4b5563";
  const pageCss = opts?.page
    ? `html { color-scheme: ${dark ? "dark" : "only light"}; }
    html, body { margin: 0; padding: 0; background: ${paper}; }
    html, body, .sheet, .sheet * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }`
    : "";
  return `
    @page { size: A4; margin: 0; }
    .sheet, .sheet * { box-sizing: border-box; }
    ${pageCss}
    .sheet {
      width: 210mm;
      min-height: 297mm;
      background: ${paper};
      color: ${ink};
      font-family: ${variant.font};
      font-size: ${theme.fontSize}px;
      line-height: ${Math.max(1.35, theme.spacing)};
      overflow-wrap: break-word;
      word-wrap: break-word;
    }
    .sheet h1, .sheet h2 { font-family: ${variant.headingFont}; }
    .sheet h1, .sheet h2, .sheet p, .sheet li, .sheet span, .sheet strong { overflow-wrap: break-word; }
    .cv-block { break-inside: avoid; page-break-inside: avoid; margin: 0 0 ${theme.blockGap}px; min-width: 0; display: flex; flex-direction: column; }
    .cv-block:empty { display: none; }
    .cv-block[data-align="center"] { text-align: center; }
    .cv-block[data-align="right"] { text-align: right; }
    .cv-block[data-align="center"] h2, .cv-block[data-align="center"] .cv-badges, .cv-block[data-align="center"] .cv-job-head { justify-content: center; }
    .cv-block[data-align="right"] h2, .cv-block[data-align="right"] .cv-badges, .cv-block[data-align="right"] .cv-job-head { justify-content: flex-end; }
    .cv-block[data-align="center"] .cv-plain, .cv-block[data-align="right"] .cv-plain, .cv-block[data-align="center"] .cv-job ul, .cv-block[data-align="right"] .cv-job ul { list-style-position: inside; padding-left: 0; }
    .cv-block[data-valign="middle"] { justify-content: center; }
    .cv-block[data-valign="bottom"] { justify-content: flex-end; }
    .cv-block[data-valign="middle"], .cv-block[data-valign="bottom"] { min-height: 42px; }
    .cv-block h2 { margin: 0 0 7px; font-size: 0.78em; letter-spacing: 0.14em; text-transform: uppercase; color: ${color}; font-weight: 800; display: flex; align-items: center; gap: 6px; }
    .cv-ico { font-size: 0.95em; letter-spacing: 0; }
    .cv-job { break-inside: avoid; page-break-inside: avoid; margin: 0 0 10px; min-width: 0; }
    .cv-job-head { display: flex; justify-content: space-between; gap: 10px; align-items: baseline; flex-wrap: wrap; }
    .cv-job-head strong { font-size: 1.02em; }
    .cv-job-head span, .cv-meta { color: ${meta}; font-size: 0.9em; }
    .cv-job ul, .cv-plain { margin: 4px 0 0; padding-left: 16px; }
    .cv-job li, .cv-plain li { margin: 0 0 3px; }
    .cv-photo { width: var(--photo-size, 92px); height: var(--photo-size, 92px); overflow: hidden; flex: 0 0 auto; display: flex; align-items: center; justify-content: center; position: relative; cursor: pointer; border: 3px solid rgba(255,255,255,.85); box-shadow: 0 0 0 1px rgba(15,23,42,.08); background: rgba(15,23,42,.08); }
    .cv-identity h1 { margin-top: 0; }
    .cv-contact p { margin: 0; }
    .photo-circle { border-radius: 50%; }
    .photo-rounded { border-radius: 16px; }
    .photo-square { border-radius: 4px; }
    .photo-ring { box-shadow: 0 0 0 4px ${color}; border-color: ${paper}; }
    .photo-align-left { margin-left: 0; margin-right: auto; }
    .photo-align-center { margin-left: auto; margin-right: auto; }
    .photo-align-right { margin-left: auto; margin-right: 0; }
    .cv-block[data-block] { outline: none; }
    .cv-photo img { display: block; width: 100%; height: 100%; max-width: none; max-height: none; object-fit: var(--photo-fit, cover); object-position: var(--photo-x, 50%) var(--photo-y, 50%); transform: scale(var(--photo-scale, 1)); transform-origin: center center; }
    .photo-fit-contain img { object-fit: contain; object-position: center center; }
    .engine-sidebar-left .side, .engine-sidebar-right .side, .engine-sidebar-left .main, .engine-sidebar-right .main, .engine-top-header .body > *, .engine-timeline .timeline, .engine-single-column { display: flex; flex-direction: column; }
    .engine-sidebar-left .side, .engine-sidebar-right .side, .engine-sidebar-left .main, .engine-sidebar-right .main { min-height: 297mm; }
    .cv-block[data-valign="middle"] { margin-top: auto; margin-bottom: auto; }
    .cv-block[data-valign="bottom"] { margin-top: auto; }
    .cv-badges { display: flex; flex-wrap: wrap; gap: 6px; }
    .cv-badges span { border: 1px solid ${color}; color: ${color}; background: ${color}14; border-radius: 999px; padding: 3px 9px; font-size: 0.82em; font-weight: 650; }
    .cv-bars { display: grid; gap: 6px; }
    .cv-bar { margin: 0 0 5px; }
    .cv-bar span { display: block; font-size: 0.9em; }
    .cv-bar i { display: block; height: 6px; background: ${color}; border-radius: 99px; }
    .engine-sidebar-left, .engine-sidebar-right { display: grid; grid-template-columns: 68mm minmax(0, 1fr); min-height: 297mm; align-items: stretch; }
    .engine-sidebar-right { grid-template-columns: minmax(0, 1fr) 68mm; }
    .engine-sidebar-left .side, .engine-sidebar-right .side { background: ${color}; color: #f8fafc; padding: 14mm 7mm; min-width: 0; }
    .side p, .side li, .banner p { overflow-wrap: anywhere; }
    .engine-sidebar-left .side h1, .engine-sidebar-right .side h1, .engine-sidebar-left .side p, .engine-sidebar-right .side p { color: #fff; }
    .engine-sidebar-left .side h1, .engine-sidebar-right .side h1 { font-size: 1.45em; margin: 10px 0 4px; }
    .engine-sidebar-left .side h2, .engine-sidebar-right .side h2 { color: #fff; border-bottom: 1px solid rgba(255,255,255,.35); padding-bottom: 4px; letter-spacing: 0.16em; }
    .engine-sidebar-left .side .cv-meta, .engine-sidebar-left .side li, .engine-sidebar-left .side p,
    .engine-sidebar-right .side .cv-meta, .engine-sidebar-right .side li, .engine-sidebar-right .side p { color: #f8fafc; }
    .engine-sidebar-left .side .cv-badges span, .engine-sidebar-right .side .cv-badges span { border-color: rgba(255,255,255,.55); color: #fff; background: rgba(255,255,255,.12); }
    .engine-sidebar-left .side .cv-bar i, .engine-sidebar-right .side .cv-bar i { background: #fff; }
    .engine-sidebar-left .main, .engine-sidebar-right .main { padding: 14mm 11mm; min-width: 0; }
    .engine-sidebar-left h1, .engine-sidebar-right h1, .engine-single-column h1, .engine-timeline h1 { margin: 0 0 4px; font-size: 1.85em; letter-spacing: -0.03em; line-height: 1.1; }
    .engine-sidebar-left .main h1, .engine-sidebar-right .main h1 { font-size: 2em; }
    .engine-sidebar-left .main h1 + p, .engine-sidebar-right .main h1 + p { color: ${color}; font-weight: 700; margin: 0 0 10px; }
    .look-navy .side, .look-classic .side { background: ${color}; }
    .look-pastel .side { background: ${color}22; color: ${ink}; }
    .look-pastel .side h1, .look-pastel .side p, .look-pastel .side li, .look-pastel .side .cv-meta { color: ${ink}; }
    .look-pastel .side h2 { color: ${color}; border-bottom-color: ${color}55; }
    .look-pastel .side .cv-badges span { border-color: ${color}; color: ${color}; background: #fff; }
    .look-pastel .side .cv-bar i { background: ${color}; }
    .look-noir .sheet, .sheet.look-noir { background: ${paper}; color: ${ink}; }
    .look-noir .side { background: #12151a; color: #f8fafc; }
    .look-noir .main { background: ${paper}; }
    .look-noir h2 { color: ${color}; }
    .look-noir .cv-badges span { border-color: ${color}; color: #fff; background: ${color}33; }
    .look-elegant .banner { background: ${color}22; color: ${ink}; border-bottom: 4px solid ${color}; }
    .look-elegant .banner h1, .look-elegant .banner p { color: ${ink}; }
    .look-elegant .banner h1 { font-size: 2.05em; }
    .cv-timeline { min-width: 0; }
    .look-pastel .cv-timeline, .look-navy .cv-timeline, .look-noir .cv-timeline, .look-elegant .cv-timeline, .engine-timeline .cv-timeline {
      border-left: 2px solid ${color};
      padding-left: 14px;
      margin-left: 4px;
    }
    .look-pastel .cv-timeline .cv-job, .look-navy .cv-timeline .cv-job, .look-noir .cv-timeline .cv-job, .look-elegant .cv-timeline .cv-job, .engine-timeline .cv-timeline .cv-job {
      position: relative;
    }
    .look-pastel .cv-timeline .cv-job:before, .look-navy .cv-timeline .cv-job:before, .look-noir .cv-timeline .cv-job:before, .look-elegant .cv-timeline .cv-job:before, .engine-timeline .cv-timeline .cv-job:before {
      content: "";
      position: absolute;
      left: -20px;
      top: 6px;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: ${color};
      box-shadow: 0 0 0 3px ${paper};
    }
    .engine-timeline, .engine-single-column { padding: ${pad}; }
    .engine-timeline { padding: 10mm 12mm; }
    .engine-timeline .cv-job { margin: 0 0 7px; }
    .engine-timeline .hero, .engine-top-header .banner { display: flex; gap: 14px; align-items: center; min-width: 0; }
    .engine-timeline .timeline { border-left: 3px solid ${color}; padding-left: 12px; min-width: 0; }
    .engine-single-column .rule { height: 3px; background: ${color}; margin: 10px 0 14px; }
    .engine-single-column h2 { border-bottom: 1px solid ${color}33; padding-bottom: 3px; }
    ${
      variant.compact
        ? `.sheet { font-size: ${Math.min(theme.fontSize, 9.3)}px; line-height: 1.32; }
    .cv-block { margin: 0 0 6px; }
    .cv-block h2 { margin: 0 0 3px; font-size: 0.82em; letter-spacing: 0.08em; }
    .cv-job { margin: 0 0 5px; }
    .cv-job li, .cv-plain li { margin: 0 0 1px; }
    .engine-single-column { padding: 9mm 11mm; }
    .engine-single-column h1 { font-size: 1.45em; }
    .engine-single-column .rule { margin: 6px 0 8px; }
    .engine-timeline { padding: 8mm 10mm; }
    .engine-timeline .hero { margin-bottom: 6px; }
    .engine-timeline h1 { font-size: 1.45em; }`
        : ""
    }
    .engine-top-header .banner { background: ${color}; color: #fff; padding: 12mm 13mm; justify-content: space-between; }
    .engine-top-header .banner h1, .engine-top-header .banner p { margin: 0; color: #fff; }
    .engine-top-header .banner h1 { font-size: 1.9em; }
    .engine-top-header .body { padding: 10mm 13mm; display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 0.75fr); gap: 16px; }
    .engine-top-header .body > * { min-width: 0; }
    .engine-top-header aside { background: ${color}10; border-radius: 10px; padding: 10px 12px; }
    .look-elegant.engine-top-header .banner { background: ${color}22; color: ${ink}; border-bottom: 4px solid ${color}; }
    .look-elegant.engine-top-header .banner h1, .look-elegant.engine-top-header .banner p { color: ${ink}; }
    .look-elegant.engine-top-header .banner h1 { font-size: 2.05em; }
    ${
      dark
        ? `.engine-sidebar-left .main, .engine-sidebar-right .main, .engine-single-column, .engine-timeline, .engine-top-header .body { background: ${paper}; color: ${ink}; }
    .look-pastel .side .cv-badges span { background: #1c1c1c; }
    .sheet .main h1, .sheet .main h2, .sheet .main p, .sheet .main li, .sheet .main strong { color: ${ink}; }
    .sheet .main h2 { color: ${color}; }
    .sheet .main h1 + p { color: ${color}; }`
        : ""
    }
    @media print {
      html, body, .sheet, .sheet * {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      html, body { background: ${paper} !important; }
      .sheet { width: 210mm; min-height: 297mm; background: ${paper} !important; }
    }
  `;
}

export function renderResumeSheet(dataInput: ResumeData, themeInput?: ResumeTheme) {
  const data = normalizeResume(dataInput);
  const theme = themeInput || data.theme;
  return render(data, theme);
}

export function renderResumeDocument(dataInput: ResumeData, themeInput?: ResumeTheme, appearance: CvAppearance = "light") {
  const data = normalizeResume(dataInput);
  const theme = themeInput || data.theme;
  const dark = appearance === "dark";
  return `<!DOCTYPE html><html lang="${theme.lang}" style="color-scheme:${dark ? "dark" : "only light"}"><head><meta charset="utf-8"/><meta name="color-scheme" content="${dark ? "dark" : "light"}"/><title>CV</title><style>${sheetCss(theme, { page: true, appearance })}</style></head><body>${renderResumeSheet(data, theme)}</body></html>`;
}

export const CV_TEMPLATES = TEMPLATE_BLOCKS;
export { TEMPLATE_CATALOG, TEMPLATE_GROUPS, getVariant } from "./cv-catalog";
