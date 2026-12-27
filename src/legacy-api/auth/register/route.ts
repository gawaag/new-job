import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/config";
import { createSession, createUser, getUserByEmail } from "@/lib/db";

export async function POST(request: Request) {
  const body = (await request.json()) as { email?: string; password?: string; name?: string };
  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";
  const name = (body.name || "").trim();
  if (!email || !password || password.length < 6 || !name) {
    return NextResponse.json({ error: "Nom, e-mail et mot de passe (6 caractères minimum) sont requis." }, { status: 400 });
  }
  if (getUserByEmail(email)) {
    return NextResponse.json({ error: "Un compte existe déjà avec cet e-mail." }, { status: 409 });
  }
  const id = createUser(email, password, name);
  const token = createSession(id);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
