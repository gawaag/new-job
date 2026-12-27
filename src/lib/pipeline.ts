import { getCv, getJob, getUserJob, listJobs, listUsersWithCv, saveTailored, upsertUserJob } from "./db";
import { scoreJob } from "./match";
import { buildCoverLetter, tailorCv, tailorForJob } from "./tailor";

export async function matchAndTailorAll() {
  const users = listUsersWithCv();
  const jobs = listJobs();
  let generated = 0;
  for (const user of users) {
    const cv = getCv(user.id);
    if (!cv) continue;
    for (const job of jobs) {
      const score = scoreJob(cv.parsed, job, user.target_title, user.target_location);
      if (score < 12) continue;
      upsertUserJob(user.id, job.id, score);
      const previous = getUserJob(user.id, job.id)?.letter_variant || 0;
      const variant = previous + 1;
      const tailored = tailorCv(cv.parsed, job);
      const letter = buildCoverLetter(cv.parsed, job, variant);
      saveTailored(user.id, job.id, tailored, letter, variant);
      generated += 1;
    }
  }
  return generated;
}

export async function tailorOne(userId: number, jobId: number, variant?: number) {
  const cv = getCv(userId);
  const job = getJob(jobId);
  if (!cv || !job) throw new Error("CV ou offre introuvable");
  const nextVariant = variant ?? (getUserJob(userId, jobId)?.letter_variant || 0) + 1;
  const { tailored, letter } = await tailorForJob(cv.parsed, job, nextVariant);
  saveTailored(userId, jobId, tailored, letter, nextVariant);
  return { tailored, letter };
}
