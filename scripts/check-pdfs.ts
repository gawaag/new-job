import fs from "node:fs";
import { extractCvText } from "../src/lib/cv-extract";
import { pdfPageCount } from "../src/lib/pdf";

async function check(file: string) {
  const buf = fs.readFileSync(file);
  const pages = await pdfPageCount(buf);
  const extracted = await extractCvText(file, buf);
  const text = extracted.text || "";
  console.log(
    JSON.stringify({
      file,
      bytes: buf.length,
      pages,
      chars: text.length,
      hasName: /Amine/.test(text),
      hasChebaibi: /Chebaibi/.test(text),
      hasAge: /\b\d{2}\s*ans\b/i.test(text),
      hasPermis: /permis/i.test(text),
      snippet: text.slice(0, 280).replace(/\s+/g, " "),
    }),
  );
}

async function main() {
  await check("output/CV_Amine_ATS_une_page.pdf");
  await check("output/CV_Amine_detaille.pdf");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
