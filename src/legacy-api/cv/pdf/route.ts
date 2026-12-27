import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { renderCvPdfHtml } from "@/lib/cv-pdf";
import { getCv } from "@/lib/db";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });
  const cv = getCv(user.id);
  if (!cv) return NextResponse.json({ error: "CV introuvable" }, { status: 404 });
  const pdf = await renderCvPdfHtml(cv.resume);
  const name = `${cv.resume.identite.prenom}_${cv.resume.identite.nom}`.replace(/[^\w]+/g, "_") || "CV";
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="CV-${name}.pdf"`,
    },
  });
}
