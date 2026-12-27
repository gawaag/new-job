import fs from "node:fs";
import path from "node:path";
import { extractCvText } from "../src/lib/cv-extract";
import { parseCv } from "../src/lib/cv-parse";
import { createUser, getCv, getUserByEmail, saveCv, updateUserProfile } from "../src/lib/db";
import { UPLOAD_DIR, ensureDirs } from "../src/lib/paths";
import { matchAndTailorAll } from "../src/lib/pipeline";

async function main() {
  ensureDirs();
  const email = "amine@exemple.local";
  let user = getUserByEmail(email);
  if (!user) {
    const id = createUser(email, "demo-demo", "Amine Chebaibi");
    user = getUserByEmail(email);
    console.log("Compte démo créé :", email, "mot de passe demo-demo", id);
  }
  if (!user) throw new Error("compte démo introuvable");
  if (!getCv(user.id)) {
    const samplePath = path.join(process.cwd(), "samples", "CV_Amine_Chebaibi.pdf");
    const buffer = fs.readFileSync(samplePath);
    const extracted = await extractCvText("CV_Amine_Chebaibi.pdf", buffer);
    const parsed = parseCv(extracted.text, extracted.items, extracted.pageWidth, extracted.photo);
    const stored = path.join(UPLOAD_DIR, `demo-${user.id}.pdf`);
    fs.writeFileSync(stored, buffer);
    saveCv(user.id, "CV_Amine_Chebaibi.pdf", stored, extracted.text, parsed);
    updateUserProfile(user.id, {
      name: parsed.name || "Amine Chebaibi",
      target_title: parsed.professional_title || "Contrôleur de gestion opérationnel",
      target_location: parsed.location || "Bagneux",
    });
    console.log("CV démo enregistré, expériences :", parsed.experience.length);
  }
  const { scrapeFranceTravail } = await import("../src/lib/scrape");
  const { upsertJob } = await import("../src/lib/db");
  const jobs = await scrapeFranceTravail("contrôleur de gestion", "Île-de-France", 12);
  for (const job of jobs) upsertJob(job);
  console.log("Offres France Travail :", jobs.length);
  const generated = await matchAndTailorAll();
  console.log("Dossiers :", generated);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
