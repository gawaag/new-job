import fs from "node:fs";
import path from "node:path";
import { extractCvText } from "../src/lib/cv-extract";
import { parseCv } from "../src/lib/cv-parse";
import { cvDataToResume } from "../src/lib/resume";

async function main() {
  const file =
    process.argv[2] ||
    "C:/Users/Dellp/.cursor/projects/c-Users-Dellp-Desktop-Job-scrapper/attachments/2d777d7c-ad4c-4b19-bf7f-0145f9cb1c03/CV__Amine_Chebaibi-1__1_.pdf";
  const extracted = await extractCvText(path.basename(file), fs.readFileSync(file));
  const parsed = parseCv(extracted.text, extracted.items, extracted.pageWidth);
  const resume = cvDataToResume(parsed);
  console.log(
    JSON.stringify(
      {
        name: parsed.name,
        title: parsed.professional_title,
        email: parsed.email,
        phone: parsed.phone,
        location: parsed.location,
        summary: parsed.summary,
        skills: parsed.skills,
        languages: parsed.languages,
        strengths: parsed.strengths,
        interests: parsed.interests,
        education: parsed.education,
        experience: parsed.experience,
        phoneRaw: extracted.text.match(/.{0,20}06 98.{0,10}/)?.[0],
        resumeName: `${resume.identite.prenom} ${resume.identite.nom}`,
        dates: resume.experiences.map((item) => [item.date_debut_mois, item.date_debut_annee, item.date_fin_mois, item.date_fin_annee]),
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
