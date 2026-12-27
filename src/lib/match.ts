import { normalize } from "./cv-parse";
import type { CvData, Job } from "./types";

const STOP = new Set(
  "le la les un une des de du et en au aux pour dans sur par avec sans ce cet cette ces son sa ses leur leurs qui que quoi dont ou où a à est sont etre être plus moins tres très vous nous ils elles on je tu il elle d l".split(
    " ",
  ),
);

export function tokens(text: string) {
  return normalize(text)
    .split(" ")
    .filter((token) => token.length > 2 && !STOP.has(token));
}

export function scoreJob(cv: CvData, job: Pick<Job, "title" | "description" | "location" | "company">, targetTitle = "", targetLocation = "") {
  const cvText = [
    cv.professional_title,
    cv.summary,
    cv.skills.join(" "),
    cv.experience.map((item) => `${item.job_title} ${item.company} ${item.bullets.join(" ")}`).join(" "),
    targetTitle,
  ].join(" ");
  const jobTokens = new Set(tokens(`${job.title} ${job.description}`));
  const cvTokens = new Set(tokens(cvText));
  let overlap = 0;
  for (const token of jobTokens) if (cvTokens.has(token)) overlap += 1;
  const titleHit = tokens(job.title).some((token) => cvTokens.has(token) || normalize(targetTitle).includes(token));
  let score = Math.min(70, overlap * 4);
  if (titleHit) score += 20;
  const loc = normalize(`${targetLocation} ${cv.location}`);
  if (loc && normalize(job.location).split(" ").some((part) => part.length > 2 && loc.includes(part))) score += 10;
  return Math.max(0, Math.min(100, score));
}

export function searchQueriesForUser(cv: CvData | null, targetTitle: string, targetLocation: string) {
  const queries: Array<{ what: string; where: string }> = [];
  const title = targetTitle || cv?.professional_title || cv?.experience[0]?.job_title || "";
  const where = targetLocation || cv?.location || "";
  if (title) queries.push({ what: title, where });
  for (const job of cv?.experience || []) {
    if (job.job_title && normalize(job.job_title) !== normalize(title)) {
      queries.push({ what: job.job_title, where });
    }
  }
  return queries.slice(0, 3);
}
