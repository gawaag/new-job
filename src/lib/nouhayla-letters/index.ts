export { NOUHAYLA_LETTER_MODELS, nouhaylaImportedCount, nouhaylaLetterById, nouhaylaLibraryReady } from "./library";
export {
  NOUHAYLA_ENGLISH_LETTER_MODELS,
  nouhaylaEnglishImportedCount,
  nouhaylaEnglishLetterById,
} from "./library-en";
export { fillLetterTemplate, letterHtmlToPlain, letterPlainToHtml, looksLikeLetterHtml, sanitizeLetterHtml } from "./fill";
export { generateNouhaylaLetter } from "./generate";
export { isNouhaylaChebaibiProfile } from "./profile";
export {
  detectLetterFamily,
  englishModelsInFamily,
  offerLetterVars,
  offerLooksEnglish,
  selectNouhaylaEnglishLetterModel,
  selectNouhaylaLetterModel,
} from "./select";
export { FAMILY_LABELS_FR, NOUHAYLA_PDF_HEADER, NOUHAYLA_PDF_HEADER_EN } from "./types";
export type {
  NouhaylaEnglishLetterModel,
  NouhaylaLetterFamily,
  NouhaylaLetterLang,
  NouhaylaLetterModel,
  OfferLetterVars,
} from "./types";
