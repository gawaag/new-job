import fs from "node:fs";
import { chromium } from "playwright";
import { renderResumeDocument } from "./cv-templates";
import { pdfPageCount } from "./pdf";
import { cvDataToResume, normalizeResume } from "./resume";
import type { CvData, ResumeData, ResumeTheme } from "./types";

async function launchBrowser() {
  const attempts: Array<{ channel?: "msedge" | "chrome" }> = [{ channel: "msedge" }, { channel: "chrome" }, {}];
  let lastError: unknown;
  for (const options of attempts) {
    try {
      return await chromium.launch({ headless: true, ...options });
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Impossible d'ouvrir le navigateur pour le PDF.");
}

export async function renderCvPdfHtml(input: ResumeData | CvData, outfile?: string, theme?: ResumeTheme) {
  const resume = "identite" in input ? normalizeResume(input) : cvDataToResume(input);
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    await page.setContent(renderResumeDocument(resume, theme || resume.theme), { waitUntil: "load" });
    const buffer = Buffer.from(
      await page.pdf({
        format: "A4",
        printBackground: true,
        margin: { top: "0", right: "0", bottom: "0", left: "0" },
        preferCSSPageSize: true,
      }),
    );
    if (outfile) fs.writeFileSync(outfile, buffer);
    return buffer;
  } finally {
    await browser.close();
  }
}

export { pdfPageCount };
