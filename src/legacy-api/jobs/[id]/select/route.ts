import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { getUserJob, setSelected } from "@/lib/db";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });
  const { id } = await context.params;
  const jobId = Number(id);
  const body = (await request.json()) as { selected?: boolean };
  if (!getUserJob(user.id, jobId)) {
    return NextResponse.json({ error: "Offre introuvable" }, { status: 404 });
  }
  setSelected(user.id, jobId, Boolean(body.selected));
  return NextResponse.json({ ok: true });
}
