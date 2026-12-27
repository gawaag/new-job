"use client";

import { useEffect, useState } from "react";
import { currentAccount, ensureDemoAccounts } from "./client-auth";
import {
  loadFormationState,
  saveFormationState,
  type CustomYoutubeItem,
  type FormationState,
} from "./formation-store";
import { parseYoutubeVideoId, youtubeWatchUrl } from "./youtube";

export function useFormationState() {
  const [ready, setReady] = useState(false);
  const [accountName, setAccountName] = useState("");
  const [state, setState] = useState<FormationState>({ resources: {}, videos: [] });

  useEffect(() => {
    ensureDemoAccounts().then(() => {
      setAccountName(currentAccount()?.name || "");
      setState(loadFormationState());
      setReady(true);
    });
    const sync = () => {
      setAccountName(currentAccount()?.name || "");
      setState(loadFormationState());
    };
    window.addEventListener("offrescv-auth", sync);
    return () => window.removeEventListener("offrescv-auth", sync);
  }, []);

  function persist(next: FormationState) {
    setState(next);
    saveFormationState(next);
  }

  function updateResource(id: string, patch: Partial<{ done: boolean; notes: string }>) {
    const current = state.resources[id] || { done: false, notes: "" };
    persist({
      ...state,
      resources: { ...state.resources, [id]: { ...current, ...patch } },
    });
  }

  function updateVideo(id: string, patch: Partial<CustomYoutubeItem>) {
    persist({
      ...state,
      videos: state.videos.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    });
  }

  function addYoutube(title: string, url: string) {
    const videoId = parseYoutubeVideoId(url);
    if (!videoId) return { ok: false as const, error: "Collez un lien YouTube valide (youtube.com ou youtu.be). Les autres sites sont refusés." };
    if (state.videos.some((item) => item.videoId === videoId)) {
      return { ok: false as const, error: "Cette vidéo est déjà dans votre liste." };
    }
    const item: CustomYoutubeItem = {
      id: `yt_${Date.now().toString(36)}`,
      title: title.trim() || "Vidéo YouTube",
      url: youtubeWatchUrl(videoId),
      videoId,
      done: false,
      notes: "",
    };
    persist({ ...state, videos: [item, ...state.videos] });
    return { ok: true as const, item };
  }

  function removeVideo(id: string) {
    persist({ ...state, videos: state.videos.filter((item) => item.id !== id) });
  }

  return { ready, accountName, state, persist, updateResource, updateVideo, addYoutube, removeVideo };
}
