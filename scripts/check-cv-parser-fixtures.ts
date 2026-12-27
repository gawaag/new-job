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
  return parseCv(extracted.text, extracted.items, extracted.pageWidth);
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
      const parsed = await parseFixture(filePath);
      assert.match(parsed.professional_title, /contr[oô]leuse?\s+de gestion/i, "title should map to contrôle de gestion");
      assert.ok(parsed.summary.length > 60, "summary should be captured from profile/accroche");
      assert.ok(parsed.experience.length >= 3, "expected at least 3 experience entries");
      const withDates = parsed.experience.filter((item) => item.start_date && item.end_date);
      assert.ok(withDates.length >= 3, "professional experiences should keep their date ranges");
      assert.ok(parsed.education.length >= 3, "education entries should be detected");
      assert.ok(parsed.languages.some((line) => /franç|franc/i.test(line)), "French language should be detected");
      assert.ok(parsed.skills.every((item) => !/expériences associatives/i.test(item)), "skills should not absorb associative section heading");
    },
  },
  {
    label: "Amine regression CV",
    paths: ["C:/Users/Dellp/Desktop/Job scrapper/app/samples/CV_Amine_Chebaibi.pdf"],
    run: async (filePath) => {
      const parsed = await parseFixture(filePath);
      assert.equal(parsed.name, "Amine Chebaibi", "name regression");
      assert.match(parsed.professional_title, /contr[oô]leur/i, "title regression");
      assert.ok(parsed.experience.length >= 3, "experience regression");
      assert.ok(parsed.experience.slice(0, 3).every((item) => item.start_date), "date regression");
      assert.ok(parsed.summary.length > 80, "summary regression");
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
