import { columnsFromItems, flattenColumns, flattenTwoColumns, detectTwoColumnLayout, type TextItem } from "./cv-columns";
import { parseCv } from "./cv-parse";
import { extractPortraitPhoto } from "./cv-photo";
import { preserveOriginalWriting } from "./cv-preserve";
import { cvDataToResume, emptyResume } from "./resume";
import { validateResume } from "./skills/cv-cleaner";
import type { ResumeData } from "./types";

export type UploadedCvRead = {
  rawText: string;
  photo: string | null;
  resume: ResumeData;
};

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

async function extractPdfContents(file: File) {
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
  return { rawText: pages.join("\n\n"), items, pageWidth, photo };
}

function assertSupported(file: File) {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".doc")) {
    throw new Error("Enregistrez le fichier Word au format .docx, puis renvoyez-le.");
  }
  if (!lower.endsWith(".txt") && !lower.endsWith(".docx") && !lower.endsWith(".pdf")) {
    throw new Error("Envoyez un PDF, un fichier Word (.docx) ou un fichier texte.");
  }
}

async function extractRawContents(file: File) {
  assertSupported(file);
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".txt")) {
    return { rawText: (await file.text()).replace(/\u0000/g, "").trim(), items: [] as TextItem[], pageWidth: 595, photo: null as string | null };
  }
  if (lower.endsWith(".docx")) {
    return { rawText: await extractDocxText(file), items: [] as TextItem[], pageWidth: 595, photo: null as string | null };
  }
  return extractPdfContents(file);
}

function parseExtracted(rawText: string, items: TextItem[], pageWidth: number, photo: string | null) {
  const parsed = parseCv(rawText, items, pageWidth, photo);
  const resume = cvDataToResume(parsed);
  resume.raw_text = rawText;
  if (photo) resume.identite.photo_url = photo;
  return resume;
}

export async function readUploadedCv(file: File): Promise<UploadedCvRead> {
  const extracted = await extractRawContents(file);
  let resume = emptyResume();
  try {
    resume = parseExtracted(extracted.rawText, extracted.items, extracted.pageWidth, extracted.photo);
  } catch {
    resume.raw_text = extracted.rawText;
    if (extracted.photo) resume.identite.photo_url = extracted.photo;
  }
  resume.raw_text = extracted.rawText || resume.raw_text;
  if (extracted.photo) resume.identite.photo_url = extracted.photo;
  return { rawText: extracted.rawText, photo: extracted.photo, resume };
}

export async function extractResumeInBrowser(file: File): Promise<ResumeData> {
  const uploaded = await readUploadedCv(file);
  return preserveOriginalWriting(uploaded.resume, uploaded.rawText);
}

export function uploadAlerts(resume: ResumeData) {
  return validateResume(resume);
}
