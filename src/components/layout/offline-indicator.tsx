"use client";

import { usePWA } from "@/hooks/use-pwa";
import { WifiOff, Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function OnlineIndicator() {
  const { isOnline } = usePWA();

  if (isOnline) return null;

  return (
    <div className="sticky top-0 z-50 flex items-center justify-center gap-2 px-4 py-1.5 text-xs bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200">
      <WifiOff className="h-3 w-3 flex-shrink-0" />
      <span>离线模式 — 数据将自动同步</span>
    </div>
  );
}

export function InstallPromptBanner() {
  const { installPrompt, install } = usePWA();

  if (!installPrompt) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-border/40">
        <Download className="h-4 w-4 text-sage" />
        <span className="text-xs text-foreground">安装文心笔记到桌面</span>
        <Button size="sm" onClick={install}
          className="h-7 rounded-full text-xs bg-sage/80 hover:bg-sage text-white">
          安装
        </Button>
      </div>
    </div>
  );
}

export function SyncIndicator() {
  const { syncCount } = usePWA();

  if (syncCount === 0) return null;

  return (
    <div className="flex items-center gap-1 text-xs text-muted-foreground/60">
      <RefreshCw className="h-3 w-3" />
      <span>{syncCount} 个操作待同步</span>
    </div>
  );
}
