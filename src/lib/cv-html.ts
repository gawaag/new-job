import { renderResumeDocument, renderResumeSheet, sheetCss } from "./cv-templates";
import { cvDataToResume, normalizeResume } from "./resume";
import type { CvData, ResumeData, ResumeTheme } from "./types";

export function cvSheetCss(cv: CvData | ResumeData) {
  const resume = "identite" in cv ? normalizeResume(cv) : cvDataToResume(cv);
  return sheetCss(resume.theme);
}

export function renderCvSheetHtml(cv: CvData | ResumeData) {
  const resume = "identite" in cv ? normalizeResume(cv) : cvDataToResume(cv);
  return renderResumeSheet(resume, resume.theme);
}

export function renderCvDocument(cv: CvData | ResumeData, theme?: ResumeTheme) {
  const resume = "identite" in cv ? normalizeResume(cv) : cvDataToResume(cv);
  return renderResumeDocument(resume, theme || resume.theme);
}
