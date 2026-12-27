import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { renderCvPdfHtml } from "@/lib/cv-pdf";
import { getCv, getJob, getUserJob } from "@/lib/db";
import { tailorOne } from "@/lib/pipeline";
import { applyTailoredCv } from "@/lib/resume";
import type { CvData } from "@/lib/types";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });
  const jobId = Number((await context.params).id);
  const job = getJob(jobId);
  const cv = getCv(user.id);
  if (!job || !cv) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  let row = getUserJob(user.id, jobId);
  if (!row?.tailored_json) {
    await tailorOne(user.id, jobId);
    row = getUserJob(user.id, jobId);
  }
  const tailored = JSON.parse(row?.tailored_json || "null") as CvData | null;
  const resume = tailored ? applyTailoredCv(cv.resume, tailored) : cv.resume;
  const pdf = await renderCvPdfHtml(resume);
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="CV-${job.title.replace(/[^\w]+/g, "_")}.pdf"`,
    },
  });
}
