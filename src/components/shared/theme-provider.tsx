"use client";

import { type ReactNode, useEffect } from "react";
import { applyTheme, validateDesignPresets } from "@/lib/theme";
import { useThemeStore } from "@/lib/theme-store";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const sync = useThemeStore((state) => state.sync);

  useEffect(() => {
    sync();

    if (process.env.NODE_ENV !== "production") {
      const issues = validateDesignPresets();
      if (issues.length > 0) console.error("[theme] incomplete design preset tokens", issues);
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemChange = () => {
      if (useThemeStore.getState().mode !== "system") return;

      applyTheme("system");
      sync();
    };

    media.addEventListener("change", handleSystemChange);
    return () => media.removeEventListener("change", handleSystemChange);
  }, [sync]);

  return <>{children}</>;
}
