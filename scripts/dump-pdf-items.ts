import fs from "node:fs";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

async function main() {
  const file = process.argv[2];
  const data = new Uint8Array(fs.readFileSync(file));
  const pdf = await getDocument({ data, useSystemFonts: true }).promise;
  const page = await pdf.getPage(1);
  const viewport = page.getViewport({ scale: 1 });
  console.log("page", viewport.width, viewport.height);
  const content = await page.getTextContent();
  const items = [];
  for (const raw of content.items) {
    if (!("str" in raw) || !raw.str.trim()) continue;
    items.push({
      str: raw.str,
      x: Number(raw.transform[4].toFixed(1)),
      y: Number(raw.transform[5].toFixed(1)),
      w: Number((raw.width || 0).toFixed(1)),
      h: Number((raw.height || 0).toFixed(1)),
    });
  }
  items.sort((a, b) => b.y - a.y || a.x - b.x);
  for (const item of items) {
    console.log(`${String(item.x).padStart(6)} ${String(item.y).padStart(6)} w=${String(item.w).padStart(5)} ${item.str}`);
  }
}

main();
