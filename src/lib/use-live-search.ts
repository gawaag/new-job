"use client";

import { useEffect, useRef, useState } from "react";
import { canLaunchScrape } from "./client-auth";
import {
  fetchLiveStatus,
  isLocalApp,
  startLiveSearch,
  type LiveSearchStatus,
} from "./live-search-client";
import type { SearchCriteria } from "./types";

export function useLiveSearch(onJobsUpdated: () => void) {
  const [localApp, setLocalApp] = useState(false);
  const [workerReady, setWorkerReady] = useState(false);
  const [status, setStatus] = useState<LiveSearchStatus | null>(null);
  const [notice, setNotice] = useState("");
  const polling = useRef<number | null>(null);

  useEffect(() => {
    const local = isLocalApp();
    setLocalApp(local);
    if (!local) return;
    fetchLiveStatus()
      .then((next) => {
        setWorkerReady(true);
        setStatus(next);
      })
      .catch(() => setWorkerReady(false));
    return () => {
      if (polling.current) window.clearInterval(polling.current);
    };
  }, []);

  function stopPolling() {
    if (polling.current) {
      window.clearInterval(polling.current);
      polling.current = null;
    }
  }

  async function poll() {
    try {
      const next = await fetchLiveStatus();
      setWorkerReady(true);
      setStatus(next);
      onJobsUpdated();
      if (!next.running) stopPolling();
    } catch {
      setWorkerReady(false);
      stopPolling();
    }
  }

  async function launchLive(criteria: SearchCriteria) {
    if (!canLaunchScrape()) {
      setNotice("Seul le compte propriétaire peut lancer une recherche en direct.");
      return;
    }
    if (!isLocalApp()) {
      setNotice("La recherche en direct fonctionne seulement dans l'application locale. Collez l'offre à la main.");
      return;
    }
    try {
      const next = await startLiveSearch(criteria);
      setWorkerReady(true);
      setStatus(next);
      setNotice("");
      stopPolling();
      polling.current = window.setInterval(() => {
        void poll();
      }, 1500);
    } catch {
      setWorkerReady(false);
      setNotice("La recherche en direct a besoin de l'application locale. Collez l'offre à la main.");
    }
  }

  return { localApp, workerReady, status, notice, launchLive };
}
