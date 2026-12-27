import type { ResumeData } from "./types";

const A4_MM = 297;

export function mmToPx(mm: number) {
  return (mm * 96) / 25.4;
}

export function measureSheetOverflow(sheet: HTMLElement) {
  const limit = mmToPx(A4_MM);
  const height = Math.max(sheet.scrollHeight, sheet.getBoundingClientRect().height);
  return { height, limit, overflow: height - limit };
}

export function autofitResume(data: ResumeData, sheet: HTMLElement | null): ResumeData {
  if (!sheet) return data;
  const next = structuredClone(data);
  const { height, limit, overflow } = measureSheetOverflow(sheet);
  if (overflow <= 2) return next;
  const ratio = Math.max(0.86, limit / height);
  next.theme.fontSize = Math.max(8.5, Number((next.theme.fontSize * ratio).toFixed(2)));
  next.theme.spacing = Math.max(1.35, Number((next.theme.spacing * Math.max(ratio, 0.94)).toFixed(2)));
  next.theme.blockGap = Math.max(4, Math.round(next.theme.blockGap * ratio));
  return next;
}
