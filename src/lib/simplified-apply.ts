import { fold } from "./job-search";
import type { Job } from "./types";

export type EasyApplyFlag = 0 | 1;

const SIMPLIFIED_TEXT =
  /\bcandidature simplifiee\b|\beasy apply\b|\bcandidature simple(?: et)? rapide\b|\bsmart ?apply\b|\bpostuler en (?:1|un) clic\b/;

export function textLooksSimplifiedApply(value: string) {
  return SIMPLIFIED_TEXT.test(fold(value));
}

export function helloWorkEasyApplyFromResponseType(responseType: string): EasyApplyFlag | undefined {
  const type = responseType.trim();
  if (!type) return undefined;
  if (/^url/i.test(type) || /redirect|external|offsite|recruteur/i.test(type)) return 0;
  if (/ats|smartapply|smart.?apply/i.test(type)) return 1;
  return undefined;
}

export function helloWorkEasyApplyFromHtml(html: string): EasyApplyFlag | undefined {
  if (/postuler sur le site du recruteur/i.test(html)) return 0;
  if (textLooksSimplifiedApply(html) || /candidature simple\s*(?:&amp;|&)\s*rapide/i.test(html)) return 1;
  const decoded = html.replace(/&quot;/g, '"').replace(/&#x27;/g, "'");
  const types = [...decoded.matchAll(/product_response_type"\s*:\s*"([^"]+)"/g)].map((match) => match[1]);
  const unique = [...new Set(types)];
  if (unique.length === 1) return helloWorkEasyApplyFromResponseType(unique[0]);
  return undefined;
}

export function linkedInEasyApplyFromHtml(html: string): EasyApplyFlag | undefined {
  const onsite = /apply-link-onsite/i.test(html);
  const offsite = /apply-link-offsite/i.test(html);
  if (onsite && !offsite) return 1;
  if (offsite && !onsite) return 0;
  if (textLooksSimplifiedApply(html)) return 1;
  return undefined;
}

export function jobTeaserEasyApplyFromText(value: string): EasyApplyFlag | undefined {
  if (textLooksSimplifiedApply(value)) return 1;
  if (/\bcandidature (?:sur|via) (?:le )?site\b|\bpostuler sur le site\b|\bexternal apply\b/i.test(fold(value))) {
    return 0;
  }
  return undefined;
}

export function detectEasyApplyFromStoredJob(
  job: Pick<Job, "source" | "title" | "description" | "url" | "contract"> & { easy_apply?: number | boolean | null },
): EasyApplyFlag | undefined {
  if (job.easy_apply === 1 || job.easy_apply === true) return 1;
  if (job.easy_apply === 0 || job.easy_apply === false) return 0;
  const hay = `${job.title} ${job.contract} ${job.description} ${job.url} ${job.source}`;
  if (textLooksSimplifiedApply(hay)) return 1;
  const source = fold(job.source);
  const url = (job.url || "").toLowerCase();
  if (source.includes("jobteaser") || url.includes("jobteaser.")) {
    return jobTeaserEasyApplyFromText(hay);
  }
  return undefined;
}

export function jobIsSimplifiedApply(
  job: Pick<Job, "source" | "title" | "description" | "url" | "contract"> & { easy_apply?: number | boolean | null },
) {
  return detectEasyApplyFromStoredJob(job) === 1;
}

export function loadSimplifiedOnly(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem("offrescv.simplifiedOnly") === "1";
}

export function saveSimplifiedOnly(value: boolean) {
  window.localStorage.setItem("offrescv.simplifiedOnly", value ? "1" : "0");
}
