import { OLLAMA_MODEL, OLLAMA_URL } from "./config";

export async function ollamaAvailable() {
  try {
    const res = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(1500) });
    return res.ok;
  } catch {
    return false;
  }
}

export async function ollamaGenerate(prompt: string) {
  const res = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
      options: { temperature: 0.2 },
    }),
    signal: AbortSignal.timeout(120000),
  });
  if (!res.ok) throw new Error("Ollama indisponible");
  const data = (await res.json()) as { response?: string };
  return (data.response || "").trim();
}
