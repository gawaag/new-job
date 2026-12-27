/// <reference lib="webworker" />

export type WorkerRequest = {
  type: "translate";
  id: number;
  text: string;
  source: "fr" | "en";
  target: "fr" | "en";
};

export type WorkerReply =
  | { type: "progress"; id: number; status: string; progress: number }
  | { type: "done"; id: number; text: string }
  | { type: "error"; id: number; message: string };

type TranslatorFn = (text: string) => Promise<string>;

const models: Partial<Record<"fr-en" | "en-fr", TranslatorFn>> = {};
let loading: Promise<void> | null = null;

function pairKey(source: "fr" | "en", target: "fr" | "en"): "fr-en" | "en-fr" {
  return source === "fr" && target === "en" ? "fr-en" : "en-fr";
}

function modelId(pair: "fr-en" | "en-fr") {
  return pair === "fr-en" ? "Xenova/opus-mt-fr-en" : "Xenova/opus-mt-en-fr";
}

function splitSentences(text: string) {
  const blocks = text.split(/(\n+)/);
  const pieces: string[] = [];
  for (const block of blocks) {
    if (!block) continue;
    if (/^\n+$/.test(block)) {
      pieces.push(block);
      continue;
    }
    const sentences = block.split(/(?<=[.!?…])\s+/);
    for (const sentence of sentences) pieces.push(sentence);
  }
  return pieces.length ? pieces : [text];
}

async function loadModel(
  pair: "fr-en" | "en-fr",
  report: (status: string, progress: number) => void,
) {
  if (models[pair]) return models[pair]!;
  report("Préparation du traducteur local (1re fois uniquement)…", 2);
  const { pipeline, env } = await import("@huggingface/transformers");
  env.allowLocalModels = false;
  env.useBrowserCache = true;

  const progress_callback = (item: { status?: string; progress?: number; file?: string }) => {
    const raw = typeof item.progress === "number" ? item.progress : 0;
    const progress = Math.max(2, Math.min(99, Math.round(raw)));
    const file = item.file ? ` ${item.file}` : "";
    report(`Préparation du traducteur local (1re fois uniquement)…${file}`, progress);
  };
  let pipe: Awaited<ReturnType<typeof pipeline>>;
  try {
    pipe = await pipeline("translation", modelId(pair), { dtype: "q8", progress_callback });
  } catch {
    pipe = await pipeline("translation", modelId(pair), { progress_callback });
  }

  const run: TranslatorFn = async (text: string) => {
    const output = (await pipe(text, { max_new_tokens: 256 })) as Array<{ translation_text?: string }> | { translation_text?: string };
    if (Array.isArray(output)) return output[0]?.translation_text || text;
    return output.translation_text || text;
  };
  models[pair] = run;
  report("Traducteur local prêt.", 100);
  return run;
}

async function translateWithModel(
  text: string,
  source: "fr" | "en",
  target: "fr" | "en",
  report: (status: string, progress: number) => void,
) {
  const pair = pairKey(source, target);
  if (!models[pair]) {
    if (!loading) {
      loading = loadModel(pair, report).then(() => undefined);
    }
    try {
      await loading;
    } finally {
      loading = null;
    }
    if (!models[pair]) await loadModel(pair, report);
  }
  const run = models[pair]!;
  const pieces = splitSentences(text);
  const translated: string[] = [];
  const work = pieces.filter((piece) => piece.trim() && !/^\n+$/.test(piece));
  let done = 0;
  for (const piece of pieces) {
    if (!piece.trim() || /^\n+$/.test(piece)) {
      translated.push(piece);
      continue;
    }
    done += 1;
    report(`Traduction ${done}/${Math.max(work.length, 1)}…`, Math.round((done / Math.max(work.length, 1)) * 100));
    try {
      translated.push(await run(piece.trim()));
    } catch {
      translated.push(piece);
    }
  }
  const joined = /(\n+)/.test(text) ? translated.join("") : translated.join(" ");
  return joined.replace(/[ \t]+\n/g, "\n").trim() || text;
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const data = event.data;
  if (!data || data.type !== "translate") return;
  const report = (status: string, progress: number) => {
    const reply: WorkerReply = { type: "progress", id: data.id, status, progress };
    self.postMessage(reply);
  };
  try {
    if (data.source === data.target || !data.text.trim()) {
      const reply: WorkerReply = { type: "done", id: data.id, text: data.text };
      self.postMessage(reply);
      return;
    }
    const text = await translateWithModel(data.text, data.source, data.target, report);
    const reply: WorkerReply = { type: "done", id: data.id, text };
    self.postMessage(reply);
  } catch (error) {
    const reply: WorkerReply = {
      type: "error",
      id: data.id,
      message: error instanceof Error ? error.message : "Traduction impossible.",
    };
    self.postMessage(reply);
  }
};
