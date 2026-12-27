import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { extractCvText } from "../src/lib/cv-extract";
import { parseCv } from "../src/lib/cv-parse";

type FixtureCheck = {
  label: string;
  paths: string[];
  run: (filePath: string) => Promise<void>;
};

function firstExistingPath(paths: string[]) {
  return paths.find((candidate) => fs.existsSync(candidate)) || "";
}

async function parseFixture(filePath: string) {
  const extracted = await extractCvText(path.basename(filePath), fs.readFileSync(filePath));
  return { parsed: parseCv(extracted.text, extracted.items, extracted.pageWidth, extracted.photo), photo: extracted.photo };
}

const checks: FixtureCheck[] = [
  {
    label: "Nouhayla CV",
    paths: [
      "C:/Users/Dellp/Desktop/CV_NOUHAYLA_CHEBAIBI.pdf",
      "C:/Users/Dellp/Desktop/CV_Nouhayla_CHEBAIBI.pdf.pdf",
      "C:/Users/Dellp/Desktop/CV_Nouhayla_CHEBAIBI_FP&A.pdf",
    ],
    run: async (filePath) => {
      const { parsed, photo } = await parseFixture(filePath);
      assert.match(parsed.name, /nouhayla\s+chebaibi/i, "name should be the person, never a skill or certification");
      assert.doesNotMatch(parsed.name, /excel|expert|chebaibi1/i, "skill lines and email digits must not become the name");
      assert.match(parsed.professional_title, /contr[oô]leuse?\s+de gestion/i, "title should map to contrôle de gestion");
      assert.ok(parsed.summary.length > 60, "summary should be captured from profile/accroche");
      assert.ok(parsed.experience.length >= 3, "expected at least 3 experience entries");
      const withDates = parsed.experience.filter((item) => item.start_date && item.end_date);
      assert.ok(withDates.length >= 3, "professional experiences should keep their date ranges");
      assert.ok(parsed.education.length >= 3, "education entries should be detected");
      assert.ok(parsed.education.every((item) => item.degree), "each formation should keep a degree");
      assert.ok(parsed.languages.some((line) => /franç|franc/i.test(line)), "French language should be detected");
      assert.ok(parsed.skills.some((item) => /power bi/i.test(item)), "Power BI should stay in skills");
      assert.ok(parsed.skills.some((item) => /sap/i.test(item)), "SAP should stay in skills");
      assert.ok(parsed.education.some((item) => /skema/i.test(item.institution) && /paris/i.test(`${item.institution} ${item.location}`)), "SKEMA location should stay with the formation");
      assert.ok(parsed.skills.every((item) => !/expériences associatives|mast[eè]re|skema/i.test(item)), "skills should not absorb formations");
      assert.equal(photo, null, "Nouhayla PDF has no portrait image");
    },
  },
  {
    label: "Amine regression CV",
    paths: ["C:/Users/Dellp/Desktop/Job scrapper/app/samples/CV_Amine_Chebaibi.pdf"],
    run: async (filePath) => {
      const { parsed, photo } = await parseFixture(filePath);
      assert.equal(parsed.name, "Amine Chebaibi", "name regression");
      assert.match(parsed.professional_title, /contr[oô]leur/i, "title regression");
      assert.ok(parsed.experience.length >= 3, "experience regression");
      assert.ok(parsed.experience.slice(0, 3).every((item) => item.start_date), "date regression");
      assert.ok(parsed.summary.length > 80, "summary regression");
      assert.ok(parsed.education.length >= 2, "education regression");
      assert.ok(parsed.education.some((item) => /master/i.test(item.degree) && /skema/i.test(item.institution)), "SKEMA master should stay in formations");
      assert.ok(parsed.education.some((item) => /master/i.test(item.degree) && /iae/i.test(item.institution)), "IAE master should stay in formations");
      assert.ok(parsed.skills.includes("Excel") || parsed.skills.some((item) => /excel/i.test(item)), "skills regression");
      assert.ok(photo && photo.startsWith("data:image/"), "Amine portrait should be extracted from the PDF");
      assert.equal(parsed.photo, photo, "parsed photo should match extracted photo");
    },
  },
  {
    label: "Jamal 2026 CV",
    paths: ["C:/Users/Dellp/Desktop/CV_Jamal_Nassiri_2026.pdf", "C:/Users/Dellp/Desktop/CV model.pdf"],
    run: async (filePath) => {
      const { parsed, photo } = await parseFixture(filePath);
      assert.ok(parsed.education.length >= 3, "Jamal formations should stay in education");
      assert.ok(
        parsed.education.some((item) => /ofppt|ista|développement informatique|developpement informatique/i.test(`${item.degree} ${item.institution}`)),
        "OFPPT / ISTA formation should be detected",
      );
      assert.ok(parsed.education.some((item) => /baccalaur/i.test(item.degree)), "baccalauréat should stay in formations");
      assert.ok(parsed.skills.every((item) => !/baccalaur|ofppt|\bista\b|lyc[eé]e|facult/i.test(item)), "skills should not absorb formations");
      assert.ok(parsed.skills.filter((item) => /installation|diagnostic|support|caméra|camera|sécurité|securite/i.test(item)).length >= 3, "Jamal skills should stay in competences");
      assert.ok(photo && photo.startsWith("data:image/"), "Jamal portrait should be extracted from the PDF");
    },
  },
];

async function main() {
  let executed = 0;
  for (const check of checks) {
    const fixturePath = firstExistingPath(check.paths);
    if (!fixturePath) {
      console.warn(`[skip] ${check.label}: fixture not found`);
      continue;
    }
    await check.run(fixturePath);
    executed += 1;
    console.log(`[ok] ${check.label}`);
  }
  if (executed === 0) {
    throw new Error("No CV fixtures were found. Add at least one fixture path before running checks.");
  }
  console.log(`Completed ${executed} fixture check(s).`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
