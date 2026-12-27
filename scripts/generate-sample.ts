import fs from "node:fs";
import path from "node:path";
import { extractCvText } from "../src/lib/cv-extract";
import { parseCv } from "../src/lib/cv-parse";
import { renderCvPdfHtml, pdfPageCount } from "../src/lib/cv-pdf";
import { OUTPUT_DIR, ensureDirs } from "../src/lib/paths";
import { renderLetterPdf } from "../src/lib/pdf";
import { getVariant } from "../src/lib/cv-catalog";
import { cvDataToResume, normalizeResume } from "../src/lib/resume";
import { buildCoverLetter, tailorCv } from "../src/lib/tailor";
import type { CvData, CvTemplateId, ResumeData } from "../src/lib/types";

const SAMPLE_PHOTO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><rect width="240" height="240" fill="#94a3b8"/><circle cx="120" cy="92" r="42" fill="#e2e8f0"/><ellipse cx="120" cy="210" rx="78" ry="58" fill="#e2e8f0"/></svg>`,
  );

function fromBaseResume(): CvData | null {
  const file = path.join(process.cwd(), "..", "output", "base-resume.json");
  if (!fs.existsSync(file)) return null;
  const raw = JSON.parse(fs.readFileSync(file, "utf8")).resume;
  return {
    name: raw.name,
    prenom: "Amine",
    nom: "Chebaibi",
    professional_title: raw.professional_title,
    email: raw.email,
    phone: raw.phone,
    location: raw.location,
    linkedin: "",
    photo: null,
    summary: raw.summary,
    skills: raw.skills,
    languages: raw.languages,
    strengths: raw.custom_sections?.find((s: { id: string }) => s.id === "strengths")?.items || [],
    interests: raw.custom_sections?.find((s: { id: string }) => s.id === "interests")?.items || [],
    certifications: raw.certifications || [],
    education: (raw.education || []).map((item: { degree: string; institution: string; end_year: string }) => ({
      degree: item.degree,
      institution: item.institution,
      location: "",
      year: item.end_year || "",
    })),
    experience: raw.experience,
    raw_text: JSON.stringify(raw),
    layout: {
      template: "classique",
      color: "#1e3a5f",
      fontSize: 10.5,
      spacing: 1.4,
      sectionOrder: ["profil", "experiences", "formations", "competences", "certifications", "langues", "atouts", "centres_interet"],
      hiddenSections: [],
      extraBlocks: [],
      photoScale: 1,
      photoX: 50,
      photoY: 50,
    },
  };
}

function withTemplate(resume: ResumeData, template: CvTemplateId, fontSize: number): ResumeData {
  const next = normalizeResume(resume);
  next.theme.template = template;
  next.theme.color = getVariant(template).color;
  next.theme.fontSize = fontSize;
  next.theme.spacing = 1.35;
  next.theme.photoVisible = true;
  next.identite.photo_url = SAMPLE_PHOTO;
  return next;
}

async function main() {
  ensureDirs();
  const samplePath = path.join(process.cwd(), "samples", "CV_Amine_Chebaibi.pdf");
  const buffer = fs.readFileSync(samplePath);
  const extracted = await extractCvText("CV_Amine_Chebaibi.pdf", buffer);
  const parsed = parseCv(extracted.text, extracted.items, extracted.pageWidth, extracted.photo);
  const structured = fromBaseResume();
  const source = parsed.experience.length >= 3 && parsed.skills.length >= 5 ? parsed : structured || parsed;
  const resume = cvDataToResume(source);
  resume.theme.template = "maxime-navy";
  resume.theme.color = "#0f2744";
  resume.identite.photo_url = SAMPLE_PHOTO;
  fs.writeFileSync(path.join(OUTPUT_DIR, "cv-lu.json"), JSON.stringify({ parsed, resume }, null, 2));

  const jobsFile = path.join(process.cwd(), "public", "jobs.json");
  const published = JSON.parse(fs.readFileSync(jobsFile, "utf8")) as {
    jobs?: Array<{ id: number; title: string; company: string; location: string; description: string; contract: string }>;
  };
  const job =
    published.jobs?.find((item) => item.id === 12) ||
    published.jobs?.find((item) => /contrôleur financier/i.test(item.title)) || {
      title: "Contrôleur de gestion opérationnel",
      company: "Entreprise exemple",
      location: "Île-de-France",
      contract: "CDI",
      description:
        "Pilotage budgétaire, clôture mensuelle, analyse des écarts, revue financière, suivi des KPI, outils de pilotage, Excel, Power BI.",
    };
  const tailored = tailorCv(source, job);
  const letterA = buildCoverLetter(source, job, 1);
  const letterB = buildCoverLetter(source, job, 2);

  const templates: Array<{ id: CvTemplateId; file: string; font: number; onePage: boolean; color?: string }> = [
    { id: "maxime-navy", file: "CV_Amine_maxime_navy.pdf", font: 9.0, onePage: true },
    { id: "jane-noir", file: "CV_Amine_jane_noir.pdf", font: 9.0, onePage: true },
    { id: "emilie-pastel", file: "CV_Amine_emilie_pastel.pdf", font: 9.0, onePage: true },
    { id: "camilla-elegant", file: "CV_Amine_camilla_elegant.pdf", font: 9.0, onePage: true },
    { id: "maxime-navy", file: "CV_Amine_maxime_navy_vert.pdf", font: 9.0, onePage: true, color: "#1f4d3a" },
    { id: "ats-epure", file: "CV_Amine_epure_ats.pdf", font: 9.4, onePage: true },
    { id: "ats-epure", file: "CV_Amine_ATS_une_page.pdf", font: 9.4, onePage: true },
    { id: "maxime-navy", file: "CV_Amine_classique_finance.pdf", font: 9.0, onePage: true },
    { id: "h-frise", file: "CV_Amine_moderne_tech.pdf", font: 8.6, onePage: false },
    { id: "emilie-pastel", file: "CV_Amine_dynamique_commercial.pdf", font: 9.0, onePage: true },
    { id: "maxime-navy", file: "CV_Amine_detaille.pdf", font: 9.0, onePage: true },
  ];

  for (const item of templates) {
    const pdfPath = path.join(OUTPUT_DIR, item.file);
    const prepared = withTemplate(resume, item.id, item.font);
    if (item.color) prepared.theme.color = item.color;
    const pdf = await renderCvPdfHtml(prepared, pdfPath);
    const pages = await pdfPageCount(pdf);
    console.log(item.id, "pages", pages, pdfPath);
    if (item.onePage && pages !== 1) {
      throw new Error(`Le modèle ${item.id} doit tenir sur une page pour le CV d'Amine`);
    }
  }

  const letterPdf = path.join(OUTPUT_DIR, "Lettre_Amine_Chebaibi_controleur_de_gestion_operationnel.pdf");
  const letterBuf = await renderLetterPdf(letterA, source.name, letterPdf);
  fs.writeFileSync(path.join(OUTPUT_DIR, "Lettre_Amine_Chebaibi_controleur_de_gestion_operationnel.txt"), letterA);
  fs.writeFileSync(path.join(OUTPUT_DIR, "Lettre_variante_B.txt"), letterB);
  fs.writeFileSync(path.join(OUTPUT_DIR, "Lettre_offre_reelle_controleur_financier.txt"), letterA);
  const defaultPdf = path.join(OUTPUT_DIR, "CV_Amine_Chebaibi_controleur_de_gestion_operationnel.pdf");
  fs.copyFileSync(path.join(OUTPUT_DIR, "CV_Amine_classique_finance.pdf"), defaultPdf);

  console.log("Nom :", source.name);
  console.log("Expériences :", source.experience.length);
  console.log("Pages lettre :", await pdfPageCount(letterBuf));
  console.log("Lettres différentes :", letterA !== letterB);
  console.log("Missions adaptées :", tailored.experience[0]?.bullets.length);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
