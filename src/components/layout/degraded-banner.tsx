"use client";

import { useEffect, useState } from "react";
import { isServiceDegraded } from "@/lib/storage";
import { AlertTriangle } from "lucide-react";

export function DegradedBanner() {
  const [degraded, setDegraded] = useState(false);

  useEffect(() => {
    const check = () => setDegraded(isServiceDegraded());
    const interval = setInterval(check, 5000);
    check();
    return () => clearInterval(interval);
  }, []);

  if (!degraded) return null;

  return (
    <div className="sticky top-0 z-50 flex items-center justify-center gap-2 px-4 py-2 text-xs bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200">
      <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0" />
      <span>服务暂时不可用 — 数据库连接异常，正在使用本地模式</span>
    </div>
  );
}
