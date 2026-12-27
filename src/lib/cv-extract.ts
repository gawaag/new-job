import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { columnsFromItems, detectTwoColumnLayout, flattenColumns, flattenTwoColumns, type TextItem } from "./cv-columns";

export type { TextItem };

export async function extractPdfLayout(buffer: Buffer) {
  const pdf = await getDocument({ data: new Uint8Array(buffer), useSystemFonts: true }).promise;
  const items: TextItem[] = [];
  const pageTexts: string[] = [];
  let pageWidth = 595;

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });
    pageWidth = viewport.width;
    const content = await page.getTextContent();
    const pageItems: TextItem[] = [];
    for (const raw of content.items) {
      if (!("str" in raw) || !raw.str.trim()) continue;
      pageItems.push({
        str: raw.str,
        x: raw.transform[4],
        y: raw.transform[5],
        w: raw.width || 0,
        page: pageNum,
      });
    }
    items.push(...pageItems);
    const layout = detectTwoColumnLayout(pageItems, viewport.width);
    pageTexts.push(layout.kind === "two" ? flattenTwoColumns(layout) : flattenColumns(columnsFromItems(pageItems, viewport.width)));
  }

  return { text: pageTexts.join("\n\n"), items, pageWidth };
}

async function extractPdfPhoto() {
  return null as string | null;
}

async function extractDocxText(buffer: Buffer) {
  const mammoth = await import("mammoth");
  const html = await mammoth.convertToHtml({ buffer });
  const text = html.value
    .replace(/<\/(p|h[1-6]|li|tr|div)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (text) return text;
  const raw = await mammoth.extractRawText({ buffer });
  return raw.value.trim();
}

export async function extractCvText(filename: string, buffer: Buffer) {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".txt")) {
    return { text: buffer.toString("utf8"), items: [] as TextItem[], photo: null as string | null, pageWidth: 595 };
  }
  if (lower.endsWith(".docx")) {
    return { text: await extractDocxText(buffer), items: [] as TextItem[], photo: null as string | null, pageWidth: 595 };
  }
  if (lower.endsWith(".pdf")) {
    const layout = await extractPdfLayout(buffer);
    const photo = await extractPdfPhoto();
    return { ...layout, photo };
  }
  throw new Error("Format non pris en charge. Envoyez un PDF, un fichier Word (.docx) ou un fichier texte.");
}
