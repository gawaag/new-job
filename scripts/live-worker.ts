import http from "node:http";
import { LIVE_WORKER_PORT } from "../src/lib/config";
import { getLiveSearchStatus, startLiveSearch } from "../src/lib/live-search";
import { normalizeDateFilter } from "../src/lib/job-search";
import type { SearchCriteria } from "../src/lib/types";

const allowed = new Set(["http://localhost:3001", "http://127.0.0.1:3001"]);

function cors(req: http.IncomingMessage, res: http.ServerResponse) {
  const origin = req.headers.origin || "";
  if (allowed.has(origin)) res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function json(res: http.ServerResponse, code: number, payload: unknown) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function readBody(req: http.IncomingMessage) {
  return new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(chunk as Buffer));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  cors(req, res);
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }
  const url = new URL(req.url || "/", `http://127.0.0.1:${LIVE_WORKER_PORT}`);
  if (req.method === "GET" && (url.pathname === "/status" || url.pathname === "/health")) {
    json(res, 200, getLiveSearchStatus());
    return;
  }
  if (req.method === "POST" && url.pathname === "/search") {
    try {
      const body = JSON.parse((await readBody(req)) || "{}") as Partial<SearchCriteria>;
      const criteria: SearchCriteria = {
        what: String(body.what || ""),
        city: String(body.city || ""),
        country: String(body.country || "France"),
        contract: String(body.contract || ""),
        posted: normalizeDateFilter(body.posted),
      };
      const already = getLiveSearchStatus().running;
      if (!already) void startLiveSearch(criteria);
      json(res, 202, getLiveSearchStatus());
    } catch (error) {
      json(res, 400, { error: (error as Error).message });
    }
    return;
  }
  json(res, 404, { error: "Introuvable" });
});

server.listen(LIVE_WORKER_PORT, "127.0.0.1", () => {
  console.log(`Hyperysco Jobs — recherche locale sur http://127.0.0.1:${LIVE_WORKER_PORT}`);
});
