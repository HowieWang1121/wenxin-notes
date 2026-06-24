"use client";

import { useEffect, useState, useCallback } from "react";
import { flushQueue, getQueueLength } from "@/lib/offline-sync";

export function usePWA() {
  const [isOnline, setIsOnline] = useState(true);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [syncCount, setSyncCount] = useState(0);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      flushQueue().then((r) => {
        if (r.success > 0 || r.failed > 0) setSyncCount(getQueueLength());
      });
    };
    const onOffline = () => setIsOnline(false);

    setIsOnline(navigator.onLine);
    setSyncCount(getQueueLength());

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    const handler = (e: Event) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const install = useCallback(async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const result = await installPrompt.userChoice;
    if (result.outcome === "accepted") setInstallPrompt(null);
  }, [installPrompt]);

  return { isOnline, installPrompt, install, syncCount };
}
