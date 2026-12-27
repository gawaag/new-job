import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { getVariant } from "../src/lib/cv-catalog";
import { renderResumeDocument } from "../src/lib/cv-templates";
import { cvDataToResume, normalizeResume } from "../src/lib/resume";
import { parseCv } from "../src/lib/cv-parse";
import { extractCvText } from "../src/lib/cv-extract";

const PHOTO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><rect width="240" height="240" fill="#94a3b8"/><circle cx="120" cy="92" r="42" fill="#e2e8f0"/><ellipse cx="120" cy="210" rx="78" ry="58" fill="#e2e8f0"/></svg>`,
  );

async function main() {
  const sample = path.join(process.cwd(), "samples", "CV_Amine_Chebaibi.pdf");
  const extracted = await extractCvText("CV_Amine_Chebaibi.pdf", fs.readFileSync(sample));
  const parsed = parseCv(extracted.text, extracted.items, extracted.pageWidth);
  const resume = normalizeResume(cvDataToResume(parsed));
  resume.identite.photo_url = PHOTO;
  const outDir = path.join(process.cwd(), "output");
  const browser = await chromium.launch({ headless: true, channel: "msedge" }).catch(() => chromium.launch({ headless: true }));
  const page = await browser.newPage({ viewport: { width: 900, height: 1280 } });
  for (const id of ["maxime-navy", "jane-noir", "emilie-pastel", "camilla-elegant"]) {
    const variant = getVariant(id);
    resume.theme.template = id;
    resume.theme.color = variant.color;
    resume.theme.fontSize = 9;
    await page.setContent(renderResumeDocument(resume), { waitUntil: "load" });
    await page.locator(".sheet").screenshot({ path: path.join(outDir, `preview_${id}.png`) });
  }
  resume.theme.template = "maxime-navy";
  resume.theme.color = "#1f4d3a";
  await page.setContent(renderResumeDocument(resume), { waitUntil: "load" });
  await page.locator(".sheet").screenshot({ path: path.join(outDir, "preview_maxime_navy_vert.png") });
  await browser.close();
  console.log("screenshots written");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
