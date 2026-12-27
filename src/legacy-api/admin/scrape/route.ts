import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { matchAndTailorAll } from "@/lib/pipeline";
import { runDailyScrape } from "@/lib/scrape";
import type { SearchCriteria } from "@/lib/types";

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Réservé au propriétaire" }, { status: 403 });
  }
  let criteria: SearchCriteria | undefined;
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = (await request.json()) as Partial<SearchCriteria>;
    if (body.what || body.city || body.country || body.contract) {
      criteria = {
        what: String(body.what || "").trim(),
        city: String(body.city || "").trim(),
        country: String(body.country || "").trim(),
        contract: String(body.contract || "").trim(),
      };
    }
  }
  const scrape = await runDailyScrape(criteria);
  const generated = await matchAndTailorAll();
  return NextResponse.json({ ok: true, scrape, generated });
}
