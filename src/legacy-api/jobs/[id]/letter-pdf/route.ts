import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { getCv, getJob, getUserJob } from "@/lib/db";
import { renderLetterPdf } from "@/lib/pdf";
import { tailorOne } from "@/lib/pipeline";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });
  const jobId = Number((await context.params).id);
  const job = getJob(jobId);
  const cv = getCv(user.id);
  if (!job || !cv) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  let row = getUserJob(user.id, jobId);
  if (!row?.cover_letter) {
    await tailorOne(user.id, jobId);
    row = getUserJob(user.id, jobId);
  }
  const pdf = await renderLetterPdf(row?.cover_letter || "", cv.parsed.name);
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Lettre-${job.title.replace(/[^\w]+/g, "_")}.pdf"`,
    },
  });
}
