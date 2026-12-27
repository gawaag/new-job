import fs from "node:fs";
import path from "node:path";
import { structureOffer } from "../src/lib/job-structure";
import type { Job } from "../src/lib/types";

const payload = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "jobs.json"), "utf8")) as {
  jobs: Array<Job & { id: number }>;
};
const job = payload.jobs.find((item) => item.id === 10);
if (!job) throw new Error("Offre 10 introuvable");
console.log(JSON.stringify(structureOffer(job), null, 2));
