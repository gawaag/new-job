export type TextItem = {
  str: string;
  x: number;
  y: number;
  w: number;
  page: number;
};

export type LayoutLine = {
  text: string;
  y: number;
  x: number;
  column: number;
};

export type LayoutColumn = {
  index: number;
  lines: LayoutLine[];
};

export type TwoColumnLayout = {
  kind: "single" | "two";
  sidebar: "left" | "right" | "none";
  cut: number;
  colonneGauche: TextItem[];
  colonneDroite: TextItem[];
  mainCuts: number[];
};

export function collapseSpaced(value: string) {
  const trimmed = value.trim();
  const tokens = trimmed.split(/\s+/).filter(Boolean);
  if (tokens.length >= 4 && tokens.filter((token) => token.length === 1).length / tokens.length >= 0.7) {
    return tokens.join("");
  }
  return value;
}

function cleanJoin(value: string) {
  return value
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/([A-Za-zÀ-ÿ])\s+-\s+([A-Za-zÀ-ÿ])/g, "$1-$2")
    .replace(/(janv|févr|fevr|avr|sept|déc|dec)\s*\.\s*/gi, "$1. ")
    .replace(/(\d{3})\s+(\d)\b/g, "$1$2")
    .trim();
}

export function joinLineItems(items: TextItem[]) {
  const sorted = [...items].sort((a, b) => a.x - b.x);
  let text = "";
  let prevEnd = Number.NEGATIVE_INFINITY;
  for (const item of sorted) {
    const piece = item.str.replace(/\s+/g, " ");
    if (!piece.trim()) continue;
    const gap = item.x - prevEnd;
    if (text && gap > 1.15) text += " ";
    text += piece;
    prevEnd = item.x + (item.w || piece.length * 4.2);
  }
  return cleanJoin(text);
}

export function groupLines(items: TextItem[], yTol = 3.2): TextItem[][] {
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const lines: TextItem[][] = [];
  for (const item of sorted) {
    const last = lines[lines.length - 1];
    if (last && Math.abs(last[0].y - item.y) <= yTol) last.push(item);
    else lines.push([item]);
  }
  return lines.map((line) => line.sort((a, b) => a.x - b.x));
}

function coverageGaps(items: TextItem[], pageWidth: number) {
  if (items.length < 12 || pageWidth < 80) return [] as Array<{ cut: number; width: number }>;
  const width = Math.ceil(pageWidth);
  const coverage = new Array(width).fill(0);
  for (const item of items) {
    const start = Math.max(0, Math.floor(item.x));
    const end = Math.min(width - 1, Math.ceil(item.x + Math.max(item.w || 0, 4)));
    for (let x = start; x <= end; x++) coverage[x] += 1;
  }
  const gaps: Array<{ cut: number; width: number }> = [];
  let gapStart = -1;
  for (let x = 0; x < width; x++) {
    if (coverage[x] === 0) {
      if (gapStart < 0) gapStart = x;
    } else if (gapStart >= 0) {
      const gapWidth = x - gapStart;
      const cut = (gapStart + x) / 2;
      if (gapWidth >= 12 && cut > 36 && cut < pageWidth - 36) gaps.push({ cut, width: gapWidth });
      gapStart = -1;
    }
  }
  return gaps;
}

function startGaps(items: TextItem[], pageWidth: number) {
  const starts = [...new Set(items.map((item) => Math.round(item.x * 10) / 10))].sort((a, b) => a - b);
  const gaps: Array<{ cut: number; width: number }> = [];
  for (let i = 1; i < starts.length; i++) {
    const width = starts[i] - starts[i - 1];
    const cut = (starts[i] + starts[i - 1]) / 2;
    if (width >= 18 && cut > 36 && cut < pageWidth - 36) gaps.push({ cut, width });
  }
  return gaps;
}

function startCoverageGaps(items: TextItem[], pageWidth: number) {
  if (items.length < 8 || pageWidth < 80) return [] as Array<{ cut: number; width: number }>;
  const width = Math.ceil(pageWidth);
  const coverage = new Array(width).fill(0);
  for (const item of items) {
    const start = Math.max(0, Math.floor(item.x));
    const end = Math.min(width - 1, start + 2);
    for (let x = start; x <= end; x++) coverage[x] += 1;
  }
  const gaps: Array<{ cut: number; width: number }> = [];
  let gapStart = -1;
  for (let x = 0; x < width; x++) {
    if (coverage[x] === 0) {
      if (gapStart < 0) gapStart = x;
    } else if (gapStart >= 0) {
      const gapWidth = x - gapStart;
      const cut = (gapStart + x) / 2;
      if (gapWidth >= 16 && cut > 36 && cut < pageWidth - 36) gaps.push({ cut, width: gapWidth });
      gapStart = -1;
    }
  }
  return gaps;
}

function usefulMainCuts(items: TextItem[], pageWidth: number, sidebarCut: number, sidebar: "left" | "right") {
  const gaps = startCoverageGaps(items, pageWidth)
    .map((gap) => gap.cut)
    .filter((cut) => (sidebar === "left" ? cut > sidebarCut + 20 : cut < sidebarCut - 20));
  return gaps.filter((cut) => {
    const left = items.filter((item) => item.x < cut).length;
    const right = items.filter((item) => item.x >= cut).length;
    return left >= 6 && right >= 6;
  });
}

function clusterShare(items: TextItem[], cut: number) {
  const left = items.filter((item) => item.x < cut);
  const right = items.filter((item) => item.x >= cut);
  return { left, right, leftShare: left.length / Math.max(items.length, 1) };
}

export function detectTwoColumnLayout(items: TextItem[], pageWidth: number): TwoColumnLayout {
  const empty: TwoColumnLayout = {
    kind: "single",
    sidebar: "none",
    cut: 0,
    colonneGauche: items,
    colonneDroite: [],
    mainCuts: [],
  };
  if (items.length < 12 || pageWidth < 80) return empty;

  const gaps = [...coverageGaps(items, pageWidth), ...startGaps(items, pageWidth)].sort((a, b) => b.width - a.width);
  const uniqueCuts: number[] = [];
  for (const gap of gaps) {
    if (!uniqueCuts.some((cut) => Math.abs(cut - gap.cut) < 10)) uniqueCuts.push(gap.cut);
  }
  uniqueCuts.sort((a, b) => a - b);

  let best: { cut: number; sidebar: "left" | "right"; score: number } | null = null;
  for (const cut of uniqueCuts) {
    const { left, right, leftShare } = clusterShare(items, cut);
    if (left.length < 6 || right.length < 6) continue;
    const leftMax = Math.max(...left.map((item) => item.x + (item.w || 0)));
    const rightMin = Math.min(...right.map((item) => item.x));
    const separation = rightMin - leftMax;
    if (separation < 10) continue;
    const ratio = cut / pageWidth;
    const leftSidebar = ratio >= 0.18 && ratio <= 0.46 && leftShare <= 0.48;
    const rightSidebar = ratio >= 0.54 && ratio <= 0.82 && leftShare >= 0.52;
    if (!leftSidebar && !rightSidebar) continue;
    const score = separation + (leftSidebar || rightSidebar ? 20 : 0);
    if (!best || score > best.score) best = { cut, sidebar: leftSidebar ? "left" : "right", score };
  }

  if (!best) {
    const xs = items.map((item) => item.x).sort((a, b) => a - b);
    const mid = xs[Math.floor(xs.length / 2)] || pageWidth / 2;
    const left = items.filter((item) => item.x < mid);
    const right = items.filter((item) => item.x >= mid);
    const leftCenter = left.reduce((sum, item) => sum + item.x, 0) / Math.max(left.length, 1);
    const rightCenter = right.reduce((sum, item) => sum + item.x, 0) / Math.max(right.length, 1);
    if (rightCenter - leftCenter > pageWidth * 0.22 && left.length >= 8 && right.length >= 8) {
      const cut = (leftCenter + rightCenter) / 2;
      const sidebar = cut / pageWidth <= 0.5 ? "left" : "right";
      best = { cut, sidebar, score: rightCenter - leftCenter };
    }
  }

  if (!best) return empty;

  const colonneGauche = items.filter((item) => item.x < best!.cut).sort((a, b) => b.y - a.y || a.x - b.x);
  const colonneDroite = items.filter((item) => item.x >= best!.cut).sort((a, b) => b.y - a.y || a.x - b.x);
  const mainItems = best.sidebar === "left" ? colonneDroite : colonneGauche;
  const mainCuts = usefulMainCuts(mainItems, pageWidth, best.cut, best.sidebar);

  return {
    kind: "two",
    sidebar: best.sidebar,
    cut: best.cut,
    colonneGauche,
    colonneDroite,
    mainCuts,
  };
}

export function detectColumnCuts(items: TextItem[], pageWidth: number) {
  const layout = detectTwoColumnLayout(items, pageWidth);
  if (layout.kind === "single") return coverageGaps(items, pageWidth).map((gap) => gap.cut);
  return [layout.cut, ...layout.mainCuts].sort((a, b) => a - b);
}

export function columnIndex(x: number, cuts: number[]) {
  let idx = 0;
  for (const cut of cuts) {
    if (x >= cut) idx += 1;
  }
  return idx;
}

function linesFromItems(bucket: TextItem[], index: number): LayoutLine[] {
  return groupLines(bucket)
    .map((line) => ({
      text: collapseSpaced(joinLineItems(line)),
      y: line[0]?.y || 0,
      x: line[0]?.x || 0,
      column: index,
    }))
    .filter((line) => line.text);
}

export function columnsFromItems(items: TextItem[], pageWidth: number): LayoutColumn[] {
  const layout = detectTwoColumnLayout(items, pageWidth);
  if (layout.kind === "two") {
    const sidebarItems = layout.sidebar === "left" ? layout.colonneGauche : layout.colonneDroite;
    const mainItems = layout.sidebar === "left" ? layout.colonneDroite : layout.colonneGauche;
    const cuts = layout.mainCuts;
    const mainBuckets: TextItem[][] = Array.from({ length: cuts.length + 1 }, () => []);
    for (const item of mainItems) mainBuckets[columnIndex(item.x, cuts)].push(item);
    for (let i = mainBuckets.length - 1; i > 0; i--) {
      const texts = mainBuckets[i].map((item) => item.str);
      const dateLike = texts.filter(
        (text) => /\d{4}/.test(text) || /^(janv|jan|févr|fév|fev|mars|avr|mai|juin|juil|août|sept|oct|nov|déc)/i.test(text),
      ).length;
      if (texts.length && dateLike / texts.length >= 0.6) {
        mainBuckets[i - 1].push(...mainBuckets[i]);
        mainBuckets[i] = [];
      }
    }
    const columns: LayoutColumn[] = [];
    if (layout.sidebar === "left") {
      columns.push({ index: 0, lines: linesFromItems(sidebarItems, 0) });
      mainBuckets.filter((bucket) => bucket.length).forEach((bucket, offset) => {
        columns.push({ index: offset + 1, lines: linesFromItems(bucket, offset + 1) });
      });
    } else {
      mainBuckets.filter((bucket) => bucket.length).forEach((bucket, offset) => {
        columns.push({ index: offset, lines: linesFromItems(bucket, offset) });
      });
      columns.push({ index: columns.length, lines: linesFromItems(sidebarItems, columns.length) });
    }
    return columns.filter((column) => column.lines.length);
  }

  const cuts = detectColumnCuts(items, pageWidth);
  const count = cuts.length + 1;
  const buckets: TextItem[][] = Array.from({ length: count }, () => []);
  for (const item of items) buckets[columnIndex(item.x, cuts)].push(item);
  return buckets.filter((bucket) => bucket.length).map((bucket, index) => ({
    index,
    lines: linesFromItems(bucket, index),
  }));
}

export function columnsFromText(text: string): LayoutColumn[] {
  const lines = text
    .split(/\n+/)
    .map((line, index) => ({
      text: cleanJoin(line),
      y: 1000 - index,
      x: 0,
      column: 0,
    }))
    .filter((line) => line.text);
  return [{ index: 0, lines }];
}

export function flattenColumns(columns: LayoutColumn[]) {
  return columns
    .flatMap((column) =>
      column.lines.map((line) => {
        return collapseSpaced(line.text);
      }),
    )
    .join("\n");
}

export function flattenTwoColumns(layout: TwoColumnLayout) {
  const left = flattenColumns([{ index: 0, lines: linesFromItems(layout.colonneGauche, 0) }]);
  const right = flattenColumns([{ index: 1, lines: linesFromItems(layout.colonneDroite, 1) }]);
  return [left, right].filter(Boolean).join("\n\n");
}
