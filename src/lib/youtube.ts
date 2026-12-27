const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

function hostOf(url: URL) {
  return url.hostname.trim().toLowerCase();
}

function idFromPath(pathname: string, prefix: string) {
  if (!pathname.startsWith(prefix)) return "";
  return pathname.slice(prefix.length).split("/")[0] || "";
}

export function parseYoutubeVideoId(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = hostOf(url);
  if (!YOUTUBE_HOSTS.has(host)) return null;

  let id = "";
  if (host === "youtu.be" || host === "www.youtu.be") {
    id = url.pathname.replace(/^\//, "").split("/")[0] || "";
  } else if (url.searchParams.get("v")) {
    id = url.searchParams.get("v") || "";
  } else {
    id =
      idFromPath(url.pathname, "/embed/") ||
      idFromPath(url.pathname, "/shorts/") ||
      idFromPath(url.pathname, "/live/") ||
      idFromPath(url.pathname, "/v/");
  }
  return VIDEO_ID.test(id) ? id : null;
}

export function youtubeNocookieEmbedUrl(videoId: string) {
  return `https://www.youtube-nocookie.com/embed/${videoId}`;
}

export function youtubeWatchUrl(videoId: string) {
  return `https://www.youtube.com/watch?v=${videoId}`;
}
