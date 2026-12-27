"use client";

import { memo, useEffect, useRef } from "react";
import { renderResumeSheet, sheetCss, type CvAppearance } from "@/lib/cv-templates";
import { cvDataToResume, normalizeResume } from "@/lib/resume";
import type { CvData, ResumeData } from "@/lib/types";

function CvSheetInner({
  resume,
  cv,
  appearance = "light",
  editable = true,
}: {
  resume?: ResumeData;
  cv?: CvData;
  appearance?: CvAppearance;
  editable?: boolean;
}) {
  const data = resume ? normalizeResume(resume) : cvDataToResume(cv || {});
  const ref = useRef<HTMLDivElement>(null);
  const html = renderResumeSheet(data, data.theme);
  const css = sheetCss(data.theme, { appearance });
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.querySelectorAll<HTMLElement>("[data-field]").forEach((node) => {
      node.contentEditable = editable ? "true" : "false";
      node.spellcheck = false;
    });
  }, [html, editable]);
  return (
    <div className="cv-preview-wrap" ref={ref}>
      <style>{css}</style>
      <div dangerouslySetInnerHTML={{ __html: html }} suppressHydrationWarning />
    </div>
  );
}

export const CvSheet = memo(CvSheetInner);
