import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { getUserJob, setUserJobStatus } from "@/lib/db";
import type { JobStatus } from "@/lib/types";

const ALLOWED: JobStatus[] = ["open", "applied", "closed", "cancelled", "hidden"];

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });
  const jobId = Number((await context.params).id);
  const body = (await request.json()) as { status?: JobStatus };
  if (!body.status || !ALLOWED.includes(body.status)) {
    return NextResponse.json({ error: "Action inconnue" }, { status: 400 });
  }
  if (!getUserJob(user.id, jobId)) {
    return NextResponse.json({ error: "Offre introuvable" }, { status: 404 });
  }
  setUserJobStatus(user.id, jobId, body.status);
  return NextResponse.json({ ok: true });
}
