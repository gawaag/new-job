import fs from "node:fs";
import path from "node:path";
import { listJobs } from "../src/lib/db";
import { ensureDirs } from "../src/lib/paths";

function main() {
  ensureDirs();
  const jobs = listJobs().map((job) => ({ ...job }));
  const payload = {
    published_at: new Date().toISOString(),
    jobs,
  };
  const out = path.join(process.cwd(), "public", "jobs.json");
  fs.writeFileSync(out, JSON.stringify(payload, null, 2));
  console.log(`Offres publiées : ${jobs.length} → ${out}`);
}

main();
