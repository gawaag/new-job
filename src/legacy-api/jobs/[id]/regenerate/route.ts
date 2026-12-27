import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { getCv, getJob } from "@/lib/db";
import { tailorOne } from "@/lib/pipeline";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });
  const jobId = Number((await context.params).id);
  if (!getCv(user.id) || !getJob(jobId)) {
    return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  }
  const result = await tailorOne(user.id, jobId);
  return NextResponse.json({ ok: true, letter: result.letter });
}
