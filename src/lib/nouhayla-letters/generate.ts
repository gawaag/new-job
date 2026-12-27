import type { Job } from "@/lib/types";
import { fillLetterTemplate, letterPlainToHtml } from "./fill";
import { nouhaylaLetterById } from "./library";
import { nouhaylaEnglishLetterById } from "./library-en";
import { offerLetterVars, offerLooksEnglish, selectNouhaylaEnglishLetterModel, selectNouhaylaLetterModel } from "./select";
import type { NouhaylaEnglishLetterModel, NouhaylaLetterLang, NouhaylaLetterModel } from "./types";

export type NouhaylaGeneratedLetter = {
  model: NouhaylaLetterModel | NouhaylaEnglishLetterModel;
  subject: string;
  body: string;
  html: string;
  plain: string;
  missingBodies: boolean;
  englishModel: boolean;
};

function fromTemplate(
  model: NouhaylaLetterModel | NouhaylaEnglishLetterModel,
  job: Job,
  englishModel: boolean,
): NouhaylaGeneratedLetter {
  const vars = offerLetterVars(job);
  const missingBodies = !model.body.trim();
  const subject = missingBodies ? "" : fillLetterTemplate(model.subject, vars);
  const body = missingBodies ? "" : fillLetterTemplate(model.body, vars);
  const plain = [subject, body].filter(Boolean).join("\n\n");
  return {
    model,
    subject,
    body,
    html: letterPlainToHtml(plain),
    plain,
    missingBodies,
    englishModel,
  };
}

export function generateNouhaylaLetter(
  job: Job,
  options?: {
    lang?: NouhaylaLetterLang;
    modelId?: number;
    englishModelId?: string;
    offerDefault?: boolean;
  },
): NouhaylaGeneratedLetter {
  if (options?.englishModelId) {
    return fromTemplate(nouhaylaEnglishLetterById(options.englishModelId), job, true);
  }
  if (options?.modelId) {
    return fromTemplate(nouhaylaLetterById(options.modelId), job, false);
  }
  // Translate button path: keep the previous English generation exactly.
  if (options?.lang === "en" && !options.offerDefault) {
    return fromTemplate(selectNouhaylaLetterModel(job, "en"), job, false);
  }
  if (options?.offerDefault !== false && offerLooksEnglish(job)) {
    return fromTemplate(selectNouhaylaEnglishLetterModel(job), job, true);
  }
  return fromTemplate(selectNouhaylaLetterModel(job, options?.lang), job, false);
}
