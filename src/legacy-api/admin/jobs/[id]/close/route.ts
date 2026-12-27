import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { getJob, setJobClosed } from "@/lib/db";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Réservé au propriétaire" }, { status: 403 });
  }
  const jobId = Number((await context.params).id);
  if (!getJob(jobId)) return NextResponse.json({ error: "Offre introuvable" }, { status: 404 });
  const body = (await request.json()) as { closed?: boolean };
  setJobClosed(jobId, body.closed !== false);
  return NextResponse.json({ ok: true });
}
