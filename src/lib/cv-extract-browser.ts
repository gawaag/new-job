import { columnsFromItems, flattenColumns, flattenTwoColumns, detectTwoColumnLayout, type TextItem } from "./cv-columns";
import { parseCv } from "./cv-parse";
import { extractPortraitPhoto } from "./cv-photo";
import { cleanResume } from "./skills/cv-cleaner";
import { cvDataToResume } from "./resume";
import type { ResumeData } from "./types";

async function extractDocxText(file: File) {
  const mammoth = await import("mammoth");
  const arrayBuffer = await file.arrayBuffer();
  const html = await mammoth.convertToHtml({ arrayBuffer });
  const text = html.value
    .replace(/<\/(p|h[1-6]|li|tr|div)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (text) return text;
  const raw = await mammoth.extractRawText({ arrayBuffer });
  return raw.value.trim();
}

async function extractPdfResume(file: File) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data }).promise;
  const items: TextItem[] = [];
  const pages: string[] = [];
  let pageWidth = 595;
  for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
    const page = await doc.getPage(pageNum);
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
        w: "width" in raw ? Number(raw.width) || 0 : 0,
        page: pageNum,
      });
    }
    items.push(...pageItems);
    const layout = detectTwoColumnLayout(pageItems, viewport.width);
    pages.push(layout.kind === "two" ? flattenTwoColumns(layout) : flattenColumns(columnsFromItems(pageItems, viewport.width)));
  }
  let photo: string | null = null;
  try {
    photo = await extractPortraitPhoto(doc, pdfjs);
  } catch {
    photo = null;
  }
  const parsed = parseCv(pages.join("\n\n"), items, pageWidth, photo);
  const resume = cvDataToResume(parsed);
  resume.raw_text = pages.join("\n\n");
  if (photo) resume.identite.photo_url = photo;
  return resume;
}

export async function extractResumeInBrowser(file: File): Promise<ResumeData> {
  const lower = file.name.toLowerCase();
  let resume: ResumeData;
  if (lower.endsWith(".txt")) {
    resume = cvDataToResume(parseCv(await file.text(), []));
  } else if (lower.endsWith(".docx")) {
    resume = cvDataToResume(parseCv(await extractDocxText(file), []));
  } else if (lower.endsWith(".pdf")) {
    resume = await extractPdfResume(file);
  } else if (lower.endsWith(".doc")) {
    throw new Error("Enregistrez le fichier Word au format .docx, puis renvoyez-le.");
  } else {
    throw new Error("Envoyez un PDF, un fichier Word (.docx) ou un fichier texte.");
  }
  return cleanResume(resume).resume;
}
