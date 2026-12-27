import fs from "node:fs";
import path from "node:path";

export const ROOT = process.cwd();
export const DATA_DIR = path.join(ROOT, "data");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
export const GENERATED_DIR = path.join(DATA_DIR, "generated");
export const OUTPUT_DIR = path.join(ROOT, "output");
export const DB_PATH = path.join(DATA_DIR, "offrescv.sqlite");

export function ensureDirs() {
  for (const dir of [DATA_DIR, UPLOAD_DIR, GENERATED_DIR, OUTPUT_DIR]) {
    fs.mkdirSync(dir, { recursive: true });
  }
}
