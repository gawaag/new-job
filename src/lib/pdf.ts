import fs from "node:fs";
import PDFDocument from "pdfkit";
import { resolveColor } from "./colors";
import type { CvData } from "./types";

function collect(doc: PDFKit.PDFDocument) {
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    doc.on("data", (chunk) => chunks.push(chunk as Buffer));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
}

function wrapHeight(doc: PDFKit.PDFDocument, text: string, width: number, size: number, font = "Times-Roman") {
  doc.font(font).fontSize(size);
  return doc.heightOfString(text, { width });
}

export async function renderCvPdf(cv: CvData, outfile?: string, colorId?: string) {
  const color = resolveColor(colorId);
  const doc = new PDFDocument({ size: "A4", margin: 0, autoFirstPage: true });
  const done = collect(doc);
  const pageW = 595.28;
  const pageH = 841.89;
  const sideW = 188;
  const rightX = 204;
  const rightW = pageW - rightX - 22;

  doc.rect(0, 0, sideW, pageH).fill(color.sidebar);

  let leftY = 28;
  const leftX = 16;
  const leftW = sideW - 32;

  const leftHeading = (title: string) => {
    doc.fillColor("#ffffff").font("Times-Bold").fontSize(9).text(title.toUpperCase(), leftX, leftY, { width: leftW });
    leftY += 14;
    doc.moveTo(leftX, leftY).lineTo(leftX + leftW, leftY).strokeColor("#ffffff").lineWidth(0.6).stroke();
    leftY += 8;
  };

  const leftBody = (text: string, size = 8) => {
    doc.fillColor("#f4f7f8").font("Times-Roman").fontSize(size);
    doc.text(text, leftX, leftY, { width: leftW, align: "left" });
    leftY = doc.y + 4;
  };

  if (cv.summary) {
    leftHeading("Profil");
    leftBody(cv.summary, 8);
    leftY += 8;
  }
  if (cv.skills.length) {
    leftHeading("Compétences");
    for (const skill of cv.skills) leftBody(skill.toUpperCase(), 8);
    leftY += 8;
  }
  if (cv.languages.length) {
    leftHeading("Langues");
    for (const lang of cv.languages) leftBody(lang, 8);
    leftY += 8;
  }
  if (cv.strengths.length) {
    leftHeading("Atouts");
    for (const item of cv.strengths) leftBody(item, 8);
    leftY += 8;
  }
  if (cv.interests.length) {
    leftHeading("Centres d'intérêt");
    leftBody(cv.interests.join(", "), 8);
  }

  let y = 28;
  const name = (cv.name || "Candidat").toUpperCase();
  doc.fillColor(color.name).font("Times-Bold").fontSize(18).text(name, rightX, y, { width: rightW });
  y = doc.y + 2;
  doc.fillColor(color.heading).font("Times-Bold").fontSize(10).text((cv.professional_title || "").toUpperCase(), rightX, y, {
    width: rightW,
  });
  y = doc.y + 4;
  doc.fillColor("#333333").font("Times-Roman").fontSize(8.5).text(
    [cv.location, cv.phone, cv.email].filter(Boolean).join("   ·   "),
    rightX,
    y,
    { width: rightW },
  );
  y = doc.y + 12;

  const rightHeading = (title: string) => {
    doc.fillColor(color.heading).font("Times-Bold").fontSize(10).text(title.toUpperCase(), rightX, y, { width: rightW });
    y = doc.y + 3;
    doc.moveTo(rightX, y).lineTo(rightX + rightW, y).strokeColor(color.heading).lineWidth(0.8).stroke();
    y += 8;
  };

  if (cv.experience.length) {
    rightHeading("Expériences professionnelles");
    for (const job of cv.experience) {
      if (y > 780) break;
      doc.fillColor(color.heading).font("Times-Bold").fontSize(9).text(job.company || "", rightX, y, { width: rightW * 0.62 });
      const dates = [job.start_date, job.end_date].filter(Boolean).join(" – ");
      doc.fillColor("#444444").font("Times-Italic").fontSize(8).text(dates, rightX + rightW * 0.62, y, {
        width: rightW * 0.38,
        align: "right",
      });
      y = Math.max(doc.y, y + 12);
      doc.fillColor("#222222").font("Times-Bold").fontSize(8.5).text(job.job_title || "", rightX, y, { width: rightW });
      y = doc.y + 1;
      if (job.location) {
        doc.fillColor("#555555").font("Times-Italic").fontSize(8).text(job.location, rightX, y, { width: rightW });
        y = doc.y + 2;
      }
      doc.fillColor("#222222").font("Times-Roman").fontSize(8);
      for (const bullet of job.bullets) {
        const line = `•  ${bullet}`;
        const h = wrapHeight(doc, line, rightW - 6, 8);
        if (y + h > 820) break;
        doc.text(line, rightX, y, { width: rightW - 4 });
        y = doc.y + 1.5;
      }
      y += 7;
    }
  }

  if (cv.education.length && y < 800) {
    rightHeading("Éducation");
    for (const item of cv.education) {
      doc.fillColor(color.heading).font("Times-Bold").fontSize(8.5).text(item.institution || "", rightX, y, { width: rightW * 0.75 });
      doc.fillColor("#444444").font("Times-Roman").fontSize(8).text(item.year || "", rightX + rightW * 0.75, y, {
        width: rightW * 0.25,
        align: "right",
      });
      y = Math.max(doc.y, y + 11);
      if (item.degree) {
        doc.fillColor("#222222").font("Times-Roman").fontSize(8).text(item.degree, rightX, y, { width: rightW });
        y = doc.y + 5;
      }
    }
  }

  doc.end();
  const buffer = await done;
  if (outfile) fs.writeFileSync(outfile, buffer);
  return buffer;
}

export async function renderLetterPdf(letter: string, name: string, outfile?: string) {
  const doc = new PDFDocument({ size: "A4", margin: 56, autoFirstPage: true });
  const done = collect(doc);
  doc.fillColor("#222222").font("Times-Roman").fontSize(11).text(letter, {
    align: "left",
    lineGap: 3,
    width: 483,
  });
  doc.end();
  const buffer = await done;
  if (outfile) fs.writeFileSync(outfile, buffer);
  return buffer;
}

export async function pdfPageCount(buffer: Buffer) {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const pdf = await getDocument({ data: new Uint8Array(buffer), useSystemFonts: true }).promise;
  return pdf.numPages;
}
