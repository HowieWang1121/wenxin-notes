"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "@/hooks/use-theme";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </SessionProvider>
  );
}
