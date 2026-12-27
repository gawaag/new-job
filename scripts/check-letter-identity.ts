import assert from "node:assert/strict";
import fs from "node:fs";
import { extractCvText } from "../src/lib/cv-extract";
import { parseCv } from "../src/lib/cv-parse";
import { cvDataToResume, normalizeResume } from "../src/lib/resume";
import { generateCoverLetter, letterFromDraft } from "../src/lib/cover-letter-engine";
import { isNouhaylaChebaibiProfile } from "../src/lib/nouhayla-letters";
import { looksLikePersonName, resolvePersonName } from "../src/lib/cv-identity";

async function main() {
  assert.equal(looksLikePersonName("Excel Expert"), false);
  assert.equal(
    resolvePersonName({
      current: "Excel Expert",
      email: "nouhayla.chebaibi1@gmail.com",
      rawText: "Nouhayla CHEBAIBI\nContrôleuse de gestion\nMicrosoft Office Specialist: Excel Expert",
      blocked: ["Microsoft Office Specialist: Excel Expert"],
    }),
    "Nouhayla Chebaibi",
  );

  const file = "C:/Users/Dellp/Desktop/CV_NOUHAYLA_CHEBAIBI.pdf";
  if (fs.existsSync(file)) {
    const extracted = await extractCvText("CV_NOUHAYLA_CHEBAIBI.pdf", fs.readFileSync(file));
    const parsed = parseCv(extracted.text, extracted.items, extracted.pageWidth, extracted.photo);
    assert.match(parsed.name, /^Nouhayla Chebaibi$/i);
    const resume = cvDataToResume(parsed);
    assert.equal(resume.identite.prenom, "Nouhayla");
    assert.equal(resume.identite.nom, "Chebaibi");
    assert.equal(isNouhaylaChebaibiProfile(resume), true);

    const broken = normalizeResume({
      ...resume,
      identite: { ...resume.identite, prenom: "Excel", nom: "Expert" },
    });
    assert.equal(broken.identite.prenom, "Nouhayla");
    assert.equal(broken.identite.nom, "Chebaibi");

    const letter = letterFromDraft(
      generateCoverLetter({
        resume: broken,
        job: {
          id: 1,
          title: "Contrôleur de Gestion Opérationnel",
          company: "Valorem Partners",
          location: "Paris",
          contract: "CDI",
          description: "Contrôle de gestion opérationnel",
        },
        lang: "fr",
        tone: "corporate",
      }),
    );
    assert.match(letter, /Nouhayla Chebaibi/);
    assert.doesNotMatch(letter, /Excel Expert/);
    assert.doesNotMatch(letter, /j'ai réalisé ce travail/i);
    assert.match(letter, /Valorem Partners/);
    assert.match(letter, /Contrôleur de Gestion Opérationnel/);
    console.log(letter);
  }
  console.log("letter identity checks passed");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
