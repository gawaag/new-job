export type { TranslateProgress } from "@/lib/translator";
export { translateCoverLetter, translateResume, translateText } from "@/lib/translator";

import { translateText, type TranslateProgress } from "@/lib/translator";

export function translateFrToEn(text: string, onProgress?: (progress: TranslateProgress) => void) {
  return translateText(text, "en", onProgress);
}
