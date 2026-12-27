import fs from "node:fs";
import path from "node:path";
import { runDailyScrape } from "../src/lib/scrape";
import type { SearchCriteria } from "../src/lib/types";

async function main() {
  console.log("Hyperysco Jobs — recherche quotidienne");
  const criteriaPath = path.join(process.cwd(), "data", "scrape-criteria.json");
  let criteria: SearchCriteria | undefined;
  if (fs.existsSync(criteriaPath)) {
    criteria = JSON.parse(fs.readFileSync(criteriaPath, "utf8")) as SearchCriteria;
    console.log("Critères :", criteria);
  }
  const scrape = await runDailyScrape(criteria);
  console.log(`Offres lues : ${scrape.found}`);
  for (const note of scrape.notes) console.log(" -", note);
  const { listJobs } = await import("../src/lib/db");
  const jobs = listJobs().map((job) => ({ ...job }));
  const out = path.join(process.cwd(), "public", "jobs.json");
  fs.writeFileSync(out, JSON.stringify({ published_at: new Date().toISOString(), jobs }, null, 2));
  console.log(`Fichier publié : ${out} (${jobs.length} offre(s))`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
