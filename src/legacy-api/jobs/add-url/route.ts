import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { getCv, upsertJob, upsertUserJob } from "@/lib/db";
import { scoreJob } from "@/lib/match";
import { tailorOne } from "@/lib/pipeline";
import { importJobFromUrl } from "@/lib/scrape";

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });
  const body = (await request.json()) as { url?: string };
  try {
    const scraped = await importJobFromUrl(body.url || "");
    const jobId = upsertJob(scraped);
    const cv = getCv(user.id);
    const score = cv ? scoreJob(cv.parsed, scraped, user.target_title, user.target_location) : 20;
    upsertUserJob(user.id, jobId, Math.max(score, 20));
    if (cv) await tailorOne(user.id, jobId);
    return NextResponse.json({ ok: true, jobId });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
