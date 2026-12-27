type PdfImage = {
  width: number;
  height: number;
  kind?: number;
  data?: Uint8Array | Uint8ClampedArray | null;
  bitmap?: CanvasImageSource & { width: number; height: number };
};

type PdfPage = {
  getViewport: (opts: { scale: number }) => { width: number; height: number };
  getOperatorList: () => Promise<{ fnArray: number[]; argsArray: unknown[] }>;
  objs: { get: (name: string, callback?: (value: unknown) => void) => unknown };
  commonObjs?: { get: (name: string, callback?: (value: unknown) => void) => unknown };
};

type PdfDoc = {
  numPages: number;
  getPage: (pageNum: number) => Promise<PdfPage>;
};

type PdfJsLike = {
  OPS: Record<string, number>;
};

type Matrix = [number, number, number, number, number, number];

type Candidate = {
  width: number;
  height: number;
  displayW: number;
  displayH: number;
  pageArea: number;
  rgba: Uint8ClampedArray;
  score: number;
};

const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

function multiply(left: Matrix, right: Matrix): Matrix {
  return [
    left[0] * right[0] + left[2] * right[1],
    left[1] * right[0] + left[3] * right[1],
    left[0] * right[2] + left[2] * right[3],
    left[1] * right[2] + left[3] * right[3],
    left[0] * right[4] + left[2] * right[5] + left[4],
    left[1] * right[4] + left[3] * right[5] + left[5],
  ];
}

function asMatrix(value: unknown): Matrix | null {
  if (!Array.isArray(value) || value.length < 6) return null;
  const nums = value.slice(0, 6).map((item) => Number(item));
  if (nums.some((item) => !Number.isFinite(item))) return null;
  return nums as Matrix;
}

async function readStore(store: { get: (name: string, callback?: (value: unknown) => void) => unknown } | undefined, name: string) {
  if (!store) return null;
  try {
    const direct = store.get(name);
    if (direct && typeof (direct as Promise<unknown>).then === "function") return await (direct as Promise<unknown>);
    if (direct) return direct;
  } catch {
    // pdfjs resolves some objects only through the callback form.
  }
  return await new Promise<unknown>((resolve) => {
    const timer = setTimeout(() => resolve(null), 4000);
    try {
      store.get(name, (value) => {
        clearTimeout(timer);
        resolve(value ?? null);
      });
    } catch {
      clearTimeout(timer);
      resolve(null);
    }
  });
}

function rgbaFromBitmap(img: PdfImage): Uint8ClampedArray | null {
  if (!img.bitmap || !img.width || !img.height) return null;
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img.bitmap, 0, 0, img.width, img.height);
    return ctx.getImageData(0, 0, img.width, img.height).data;
  }
  if (typeof OffscreenCanvas !== "undefined") {
    const canvas = new OffscreenCanvas(img.width, img.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img.bitmap, 0, 0, img.width, img.height);
    return ctx.getImageData(0, 0, img.width, img.height).data;
  }
  return null;
}

function rgbaFromImage(img: PdfImage): Uint8ClampedArray | null {
  const width = img.width;
  const height = img.height;
  const data = img.data;
  if (!width || !height) return null;
  if (!data) return rgbaFromBitmap(img);
  const pixels = width * height;
  const out = new Uint8ClampedArray(pixels * 4);
  if (img.kind === 3 || data.length === pixels * 4) {
    out.set(data.subarray(0, pixels * 4));
    return out;
  }
  if (img.kind === 2 || data.length === pixels * 3) {
    for (let i = 0, j = 0; i < pixels; i++, j += 3) {
      out[i * 4] = data[j];
      out[i * 4 + 1] = data[j + 1];
      out[i * 4 + 2] = data[j + 2];
      out[i * 4 + 3] = 255;
    }
    return out;
  }
  if (img.kind === 1 || data.length === pixels) {
    for (let i = 0; i < pixels; i++) {
      const value = data[i];
      out[i * 4] = value;
      out[i * 4 + 1] = value;
      out[i * 4 + 2] = value;
      out[i * 4 + 3] = 255;
    }
    return out;
  }
  return null;
}

function colorStats(rgba: Uint8ClampedArray) {
  let sat = 0;
  let dark = 0;
  let light = 0;
  let samples = 0;
  const step = Math.max(4, Math.floor(rgba.length / 4 / 900) * 4);
  for (let i = 0; i < rgba.length; i += step) {
    const r = rgba[i];
    const g = rgba[i + 1];
    const b = rgba[i + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    sat += max - min;
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (luma < 28) dark += 1;
    if (luma > 230) light += 1;
    samples += 1;
  }
  return {
    saturation: samples ? sat / samples : 0,
    darkShare: samples ? dark / samples : 0,
    lightShare: samples ? light / samples : 0,
  };
}

function isPlausiblePortrait(candidate: Omit<Candidate, "score">) {
  const minSide = Math.min(candidate.width, candidate.height);
  const maxSide = Math.max(candidate.width, candidate.height);
  if (minSide < 70 || maxSide < 90) return false;
  const aspect = maxSide / Math.max(minSide, 1);
  if (aspect > 2.15) return false;
  const displayMin = Math.min(candidate.displayW || candidate.width, candidate.displayH || candidate.height);
  const displayMax = Math.max(candidate.displayW || candidate.width, candidate.displayH || candidate.height);
  if (displayMin > 0 && displayMin < 42) return false;
  if (displayMax / Math.max(displayMin, 1) > 2.3) return false;
  const displayArea = (candidate.displayW || 0) * (candidate.displayH || 0);
  if (candidate.pageArea && displayArea / candidate.pageArea > 0.52) return false;
  const stats = colorStats(candidate.rgba);
  if (stats.saturation < 10 && (stats.darkShare > 0.45 || stats.lightShare > 0.55)) return false;
  if (stats.saturation < 8) return false;
  return true;
}

function scoreCandidate(candidate: Omit<Candidate, "score">) {
  const area = candidate.width * candidate.height;
  const portraitBonus = candidate.height >= candidate.width * 0.92 ? 1.18 : 1;
  const displayArea = Math.max((candidate.displayW || 0) * (candidate.displayH || 0), 1);
  return area * portraitBonus + displayArea * 8;
}

function scaleRgba(rgba: Uint8ClampedArray, width: number, height: number, maxSide: number) {
  const side = Math.max(width, height);
  if (side <= maxSide) return { rgba, width, height };
  const scale = maxSide / side;
  const nextW = Math.max(1, Math.round(width * scale));
  const nextH = Math.max(1, Math.round(height * scale));
  const out = new Uint8ClampedArray(nextW * nextH * 4);
  for (let y = 0; y < nextH; y++) {
    const srcY = Math.min(height - 1, Math.floor(y / scale));
    for (let x = 0; x < nextW; x++) {
      const srcX = Math.min(width - 1, Math.floor(x / scale));
      const src = (srcY * width + srcX) * 4;
      const dest = (y * nextW + x) * 4;
      out[dest] = rgba[src];
      out[dest + 1] = rgba[src + 1];
      out[dest + 2] = rgba[src + 2];
      out[dest + 3] = rgba[src + 3];
    }
  }
  return { rgba: out, width: nextW, height: nextH };
}

function encodeBmpDataUrl(rgba: Uint8ClampedArray, width: number, height: number) {
  const rowSize = Math.ceil((width * 3) / 4) * 4;
  const pixelSize = rowSize * height;
  const buffer = new ArrayBuffer(54 + pixelSize);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  bytes[0] = 0x42;
  bytes[1] = 0x4d;
  view.setUint32(2, 54 + pixelSize, true);
  view.setUint32(10, 54, true);
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  view.setUint32(34, pixelSize, true);
  for (let y = 0; y < height; y++) {
    const srcY = height - 1 - y;
    for (let x = 0; x < width; x++) {
      const src = (srcY * width + x) * 4;
      const dest = 54 + y * rowSize + x * 3;
      bytes[dest] = rgba[src + 2];
      bytes[dest + 1] = rgba[src + 1];
      bytes[dest + 2] = rgba[src];
    }
  }
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:image/bmp;base64,${btoa(binary)}`;
}

async function encodePhoto(rgba: Uint8ClampedArray, width: number, height: number) {
  const scaled = scaleRgba(rgba, width, height, 420);
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = scaled.width;
    canvas.height = scaled.height;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const image = ctx.createImageData(scaled.width, scaled.height);
      image.data.set(scaled.rgba);
      ctx.putImageData(image, 0, 0);
      return canvas.toDataURL("image/jpeg", 0.86);
    }
  }
  return encodeBmpDataUrl(scaled.rgba, scaled.width, scaled.height);
}

async function collectPageCandidates(page: PdfPage, opsMap: Record<string, number>) {
  const viewport = page.getViewport({ scale: 1 });
  const pageArea = viewport.width * viewport.height;
  const ops = await page.getOperatorList();
  const candidates: Candidate[] = [];
  const stack: Matrix[] = [];
  let ctm: Matrix = IDENTITY;
  const seen = new Set<string>();

  const paint = async (img: PdfImage | null, key: string) => {
    if (!img || seen.has(key)) return;
    const rgba = rgbaFromImage(img);
    if (!rgba) return;
    seen.add(key);
    const displayW = Math.hypot(ctm[0], ctm[1]);
    const displayH = Math.hypot(ctm[2], ctm[3]);
    const raw = {
      width: img.width,
      height: img.height,
      displayW,
      displayH,
      pageArea,
      rgba,
    };
    if (!isPlausiblePortrait(raw)) return;
    candidates.push({ ...raw, score: scoreCandidate(raw) });
  };

  for (let i = 0; i < ops.fnArray.length; i++) {
    const fn = ops.fnArray[i];
    const args = ops.argsArray[i] as unknown[];
    if (fn === opsMap.save) {
      stack.push(ctm);
      continue;
    }
    if (fn === opsMap.restore) {
      ctm = stack.pop() || IDENTITY;
      continue;
    }
    if (fn === opsMap.transform) {
      const matrix = asMatrix(args);
      if (matrix) ctm = multiply(ctm, matrix);
      continue;
    }
    if (fn === opsMap.paintFormXObjectBegin) {
      stack.push(ctm);
      const matrix = asMatrix(args?.[0]);
      if (matrix) ctm = multiply(ctm, matrix);
      continue;
    }
    if (fn === opsMap.paintFormXObjectEnd) {
      ctm = stack.pop() || IDENTITY;
      continue;
    }
    if (fn === opsMap.paintImageXObject || fn === opsMap.paintImageXObjectRepeat) {
      const name = String(args?.[0] || "");
      if (!name) continue;
      const img = ((await readStore(page.objs, name)) || (await readStore(page.commonObjs, name))) as PdfImage | null;
      await paint(img, name);
      continue;
    }
    if (fn === opsMap.paintInlineImageXObject) {
      await paint((args?.[0] || null) as PdfImage | null, `inline-${i}`);
    }
  }
  return candidates;
}

export async function extractPortraitPhoto(pdf: PdfDoc, pdfjs: PdfJsLike): Promise<string | null> {
  const candidates: Candidate[] = [];
  const pageCount = Math.min(pdf.numPages, 2);
  for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
    const page = await pdf.getPage(pageNum);
    candidates.push(...(await collectPageCandidates(page, pdfjs.OPS)));
  }
  candidates.sort((left, right) => right.score - left.score);
  const best = candidates[0];
  if (!best) return null;
  return encodePhoto(best.rgba, best.width, best.height);
}
