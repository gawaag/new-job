import fs from "node:fs";
import path from "node:path";
import { demoAmineResume } from "../src/lib/demo-resume";
import { OUTPUT_DIR, ensureDirs } from "../src/lib/paths";
import { resumeToCvData } from "../src/lib/resume";
import { buildCoverLetter, letterTargetsOffer } from "../src/lib/tailor";
import type { Job } from "../src/lib/types";

function main() {
  ensureDirs();
  const payload = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "jobs.json"), "utf8")) as {
    jobs: Array<Job & { id: number }>;
  };
  const job = payload.jobs.find((item) => item.id === 12) || payload.jobs.find((item) => item.company && item.description.length > 200);
  if (!job) throw new Error("Aucune offre réelle utilisable.");
  const cv = resumeToCvData(demoAmineResume());
  const letterA = buildCoverLetter(cv, job, 1);
  const letterB = buildCoverLetter(cv, job, 2);
  const letterEn = buildCoverLetter(cv, job, 1, "en");
  const outfile = path.join(OUTPUT_DIR, "Lettre_offre_reelle_controleur_financier.txt");
  fs.writeFileSync(outfile, letterA);
  fs.writeFileSync(path.join(OUTPUT_DIR, "Lettre_offre_reelle_variante_B.txt"), letterB);
  fs.writeFileSync(path.join(OUTPUT_DIR, "Lettre_offre_reelle_en.txt"), letterEn);
  const details = ["clôtures", "écarts", "forecast", "Excel", "SAP", "Cegid", "reporting", "trésorerie"].filter((item) =>
    letterA.toLowerCase().includes(item.toLowerCase()),
  );
  console.log("Offre :", job.id, job.title, "|", job.company);
  console.log("Cible le poste :", letterTargetsOffer(letterA, job));
  console.log("Détails offre dans la lettre :", details.join(", "));
  console.log("Variantes différentes :", letterA !== letterB);
  console.log("Fichier :", outfile);
  console.log("---");
  console.log(letterA);
}

main();
