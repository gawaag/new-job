export { analyzeJob, cleanCompanyName, cleanJobTitle } from "./job-analyzer";
export { conjugateBullet, conjugateBulletSentence, resumeFactCorpus } from "./conjugator";
export { matchResumeToJob, yearsOfExperience } from "./matcher";
export { LETTER_BANK, bankCounts, isBannedLetterPhrase } from "./letter-bank";
export {
  assembleLetter,
  generateCoverLetter,
  isStaleGeneratedLetter,
  letterFromDraft,
  letterTargetsOffer,
  regenerateLetterBlock,
  renderLetterBlock,
} from "./generate-letter";
export type {
  GenerateLetterInput,
  JobAnalysis,
  JobOfferInput,
  LetterBlockId,
  LetterDraft,
  LetterLang,
  LetterTone,
  MatchResult,
} from "./types";
export { BLOCK_LABELS_FR, LETTER_BLOCKS, LETTER_TONES, TONE_LABELS_FR } from "./types";
