import type { OfferLetterVars } from "./types";

function compact(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isBlankOfferValue(value: string) {
  const text = compact(value);
  if (!text) return true;
  return /^(non precise|non renseigne|n\/a|na|-|—)$/i.test(
    text.normalize("NFD").replace(/\p{Diacritic}/gu, ""),
  );
}

export function cleanOfferValue(value: string) {
  return isBlankOfferValue(value) ? "" : compact(value);
}

function removePlaceholderClause(text: string, token: string) {
  const brace = `\\{\\{\\s*${token}\\s*\\}\\}`;
  const patterns = [
    new RegExp(`\\s*[,;:]?\\s*(?:à|a|in|at|de|du|des|dans|sur|en)\\s+(?:la\\s+|le\\s+|les\\s+)?(?:ville\\s+(?:de\\s+)?)?${brace}`, "gi"),
    new RegExp(`\\s*[,;:]?\\s*(?:dans\\s+le\\s+secteur|du\\s+secteur|secteur|in\\s+the|sector)\\s+${brace}`, "gi"),
    new RegExp(`\\s*\\(\\s*${brace}\\s*\\)`, "gi"),
    new RegExp(`\\s*${brace}`, "gi"),
  ];
  let next = text;
  for (const pattern of patterns) next = next.replace(pattern, "");
  return next;
}

function tidySentence(text: string) {
  return text
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/([,;:]){2,}/g, "$1")
    .replace(/\(\s*\)/g, "")
    .replace(/\s+,/g, ",")
    .replace(/,\s*,/g, ",")
    .replace(/\s+\./g, ".")
    .replace(/\.\s*\./g, ".")
    .replace(/chez\s*,/gi, "chez")
    .replace(/\bat\s*,/gi, "at")
    .replace(/,\s*(chez|at)\b/gi, " $1")
    .replace(/\s{2,}/g, " ")
    .replace(/ +\n/g, "\n")
    .trim();
}

export function fillLetterTemplate(template: string, vars: OfferLetterVars) {
  const poste = cleanOfferValue(vars.poste);
  const entreprise = cleanOfferValue(vars.entreprise);
  const ville = cleanOfferValue(vars.ville);
  const secteur = cleanOfferValue(vars.secteur);
  let text = template.replace(/\r\n/g, "\n");
  if (!ville) text = removePlaceholderClause(text, "ville");
  if (!secteur) text = removePlaceholderClause(text, "secteur");
  const replacements: Array<[string, string]> = [
    ["poste", poste],
    ["entreprise", entreprise],
    ["ville", ville],
    ["secteur", secteur],
  ];
  for (const [token, value] of replacements) {
    text = text.replace(new RegExp(`\\{\\{\\s*${escapeRegExp(token)}\\s*\\}\\}`, "gi"), value);
  }
  text = text.replace(/\{\{\s*[a-z0-9_]+\s*\}\}/gi, "");
  return tidySentence(text);
}

export function letterPlainToHtml(text: string) {
  const blocks = text
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((item) => item.trim())
    .filter(Boolean);
  if (!blocks.length) return "<p><br></p>";
  return blocks
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

export function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const ALLOWED_TAGS = new Set(["P", "BR", "STRONG", "B", "EM", "I", "U", "UL", "OL", "LI", "DIV", "SPAN"]);

export function sanitizeLetterHtml(html: string) {
  if (typeof window === "undefined") {
    return html
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
      .replace(/\son\w+="[^"]*"/gi, "")
      .replace(/\son\w+='[^']*'/gi, "");
  }
  const template = document.createElement("template");
  template.innerHTML = html;
  const walk = (node: Node) => {
    const children = [...node.childNodes];
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement;
        if (!ALLOWED_TAGS.has(el.tagName)) {
          el.replaceWith(...el.childNodes);
          continue;
        }
        for (const attr of [...el.attributes]) {
          if (attr.name === "style" && /text-align\s*:\s*(left|center|right|justify)/i.test(attr.value)) {
            const align = attr.value.match(/text-align\s*:\s*(left|center|right|justify)/i)?.[1] || "left";
            el.setAttribute("style", `text-align: ${align}`);
          } else {
            el.removeAttribute(attr.name);
          }
        }
        walk(el);
      } else if (child.nodeType !== Node.TEXT_NODE) {
        child.parentNode?.removeChild(child);
      }
    }
  };
  walk(template.content);
  return template.innerHTML;
}

export function letterHtmlToPlain(html: string) {
  if (typeof window === "undefined") {
    return html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n\n")
      .replace(/<\/li>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .trim();
  }
  const box = document.createElement("div");
  box.innerHTML = sanitizeLetterHtml(html);
  return (box.innerText || box.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
}

export function looksLikeLetterHtml(value: string) {
  return /<\/?(p|div|br|strong|b|em|i|u|ul|ol|li|span)\b/i.test(value);
}
