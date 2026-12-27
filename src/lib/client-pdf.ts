import { getVariant } from "./cv-catalog";
import { renderResumeDocument, type CvAppearance } from "./cv-templates";
import type { ResumeData, ResumeTheme } from "./types";

export function printHtmlDocument(html: string, title = "CV") {
  const frame = document.createElement("iframe");
  frame.setAttribute("title", title);
  frame.style.position = "fixed";
  frame.style.left = "-10000px";
  frame.style.top = "0";
  frame.style.width = "210mm";
  frame.style.height = "297mm";
  frame.style.border = "0";
  frame.style.opacity = "0";
  frame.style.pointerEvents = "none";
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  if (!doc) return;
  doc.open();
  doc.write(html);
  doc.close();
  const trigger = () => {
    const win = frame.contentWindow;
    const images = [...(doc.images || [])];
    Promise.all(
      images.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              img.onload = () => resolve();
              img.onerror = () => resolve();
            }),
      ),
    ).then(() => {
      win?.focus();
      win?.print();
      window.setTimeout(() => frame.remove(), 1500);
    });
  };
  if (frame.contentWindow?.document.readyState === "complete") trigger();
  else frame.onload = trigger;
}

export function exportResumePdf(resume: ResumeData, theme?: ResumeTheme, appearance: CvAppearance = "light") {
  printHtmlDocument(renderResumeDocument(resume, theme || resume.theme, appearance), appearance === "dark" ? "CV sombre" : "CV clair");
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const NOUHAYLA_HEADER_LINES = [
  "Nouhayla Chebaibi",
  "Paris, France (Mobile France entière)",
  "(+33) 6 52 46 57 87",
  "nouhayla.chebaibi1@gmail.com",
  "LinkedIn : nouhayla chebaibi",
];

const NOUHAYLA_HEADER_LINES_EN = [
  "Nouhayla Chebaibi",
  "Paris, France (Mobile across France)",
  "(+33) 6 52 46 57 87",
  "nouhayla.chebaibi1@gmail.com",
  "LinkedIn: nouhayla chebaibi",
];

function sanitizePrintableLetterHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "");
}

export function renderLetterDocument(
  letter: string,
  resume?: ResumeData | null,
  options?: { html?: boolean; nouhaylaHeader?: boolean; nouhaylaHeaderLang?: "fr" | "en" },
) {
  const theme = resume?.theme;
  const variant = getVariant(theme?.template || "maxime-navy");
  const color = theme?.color || variant.color;
  const paper = variant.paper || "#ffffff";
  const ink = variant.ink || "#1b2430";
  const font = variant.font || '"Segoe UI", Calibri, Arial, sans-serif';
  const headingFont = variant.headingFont || font;
  const fontSize = theme?.fontSize || 11;
  const htmlBody = options?.html || /<\/?(p|div|br|strong|b|em|i|u|ul|ol|li)\b/i.test(letter);
  const paragraphs = htmlBody
    ? sanitizePrintableLetterHtml(letter)
    : letter
        .split(/\n{2,}/)
        .map((item) => item.trim())
        .filter(Boolean)
        .map((item) => `<p>${escapeHtml(item).replace(/\n/g, "<br/>")}</p>`)
        .join("");
  const headerLines = options?.nouhaylaHeaderLang === "en" ? NOUHAYLA_HEADER_LINES_EN : NOUHAYLA_HEADER_LINES;
  const header = options?.nouhaylaHeader
    ? `<header class="letter-identity">${headerLines.map(
        (line, index) =>
          `<p class="${index === 0 ? "letter-identity-name" : "letter-identity-line"}">${escapeHtml(line)}</p>`,
      ).join("")}</header>`
    : "";
  return `<!DOCTYPE html><html lang="${theme?.lang || "fr"}"><head><meta charset="utf-8"/><title>Lettre</title><style>
    @page { size: A4; margin: 0; }
    html, body { margin: 0; padding: 0; background: ${paper}; }
    .letter-sheet {
      width: 210mm;
      min-height: 297mm;
      max-height: 297mm;
      box-sizing: border-box;
      padding: 16mm 18mm 14mm;
      background: ${paper};
      color: ${ink};
      font-family: ${font};
      font-size: ${Math.max(10, Math.min(fontSize, 12))}px;
      line-height: 1.38;
      overflow: hidden;
    }
    .letter-rule { height: 4px; background: ${color}; margin: 0 0 12px; }
    .letter-identity { margin: 0 0 14px; }
    .letter-identity p { margin: 0 0 2px; font-weight: 400; color: ${ink}; font-family: ${font}; }
    .letter-identity-name { font-family: ${headingFont}; font-weight: 700; color: ${color}; font-size: 1.15em; }
    .letter-sheet p { margin: 0 0 9px; overflow-wrap: break-word; }
    .letter-sheet ul, .letter-sheet ol { margin: 0 0 9px 1.2em; padding: 0; }
    .letter-sheet li { margin: 0 0 4px; }
    .letter-body p:first-of-type { font-family: ${headingFont}; font-weight: 700; color: ${color}; }
    @media print {
      html, body, .letter-sheet, .letter-sheet * {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      html, body, .letter-sheet { background: ${paper} !important; }
    }
  </style></head><body><article class="letter-sheet"><div class="letter-rule"></div>${header}<div class="letter-body">${paragraphs}</div></article></body></html>`;
}

export function exportLetterPdf(
  letter: string,
  name: string,
  resume?: ResumeData | null,
  options?: { html?: boolean; nouhaylaHeader?: boolean; nouhaylaHeaderLang?: "fr" | "en" },
) {
  printHtmlDocument(renderLetterDocument(letter, resume, options), name || "Lettre");
}
