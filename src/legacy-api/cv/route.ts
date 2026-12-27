import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { extractCvText } from "@/lib/cv-extract";
import { maybePolishCv } from "@/lib/cv-polish";
import { parseCv } from "@/lib/cv-parse";
import { getCv, saveCv, updateCvParsed, updateUserProfile } from "@/lib/db";
import { UPLOAD_DIR, ensureDirs } from "@/lib/paths";
import { matchAndTailorAll } from "@/lib/pipeline";
import { cvDataToResume, normalizeResume, resumeToCvData } from "@/lib/resume";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });
  const cv = getCv(user.id);
  return NextResponse.json({ cv, resume: cv?.resume || null, user });
}

export async function PUT(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });
  const body = (await request.json()) as { resume?: unknown };
  const existing = getCv(user.id);
  if (!existing) return NextResponse.json({ error: "Déposez d'abord un CV." }, { status: 400 });
  const resume = normalizeResume(body.resume);
  resume.raw_text = resume.raw_text || existing.raw_text;
  updateCvParsed(user.id, resume);
  const parsed = resumeToCvData(resume);
  updateUserProfile(user.id, {
    name: user.role === "admin" ? user.name : parsed.name || user.name,
    target_title: user.target_title || parsed.professional_title,
    target_location: user.target_location || parsed.location,
    cv_color: resume.theme.color,
  });
  return NextResponse.json({ ok: true, resume });
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });
  const form = await request.formData();
  const file = form.get("file");
  const targetTitle = String(form.get("target_title") || "");
  const targetLocation = String(form.get("target_location") || "");
  const targetCountry = String(form.get("target_country") || user.target_country || "France");
  const targetContract = String(form.get("target_contract") || "");
  const cvColor = String(form.get("cv_color") || user.cv_color || "ardoise");
  if (!(file instanceof File) || file.size === 0) {
    updateUserProfile(user.id, {
      target_title: targetTitle,
      target_location: targetLocation,
      target_country: targetCountry,
      target_contract: targetContract,
      cv_color: cvColor,
    });
    return NextResponse.json({ ok: true });
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.length > 8_000_000) {
    return NextResponse.json({ error: "Le fichier est trop lourd (8 Mo maximum)." }, { status: 400 });
  }
  try {
    const extracted = await extractCvText(file.name, buffer);
    const parsed = await maybePolishCv(parseCv(extracted.text, extracted.items, extracted.pageWidth, extracted.photo));
    const resume = cvDataToResume(parsed);
    ensureDirs();
    const stored = path.join(UPLOAD_DIR, `${user.id}-${Date.now()}-${file.name.replace(/[^\w.\-]+/g, "_")}`);
    fs.writeFileSync(stored, buffer);
    saveCv(user.id, file.name, stored, extracted.text, resume);
    updateUserProfile(user.id, {
      name: user.role === "admin" ? user.name : parsed.name || user.name,
      target_title: targetTitle || parsed.professional_title,
      target_location: targetLocation || parsed.location,
      target_country: targetCountry,
      target_contract: targetContract,
      cv_color: cvColor,
    });
    await matchAndTailorAll();
    return NextResponse.json({ ok: true, parsed, resume });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
