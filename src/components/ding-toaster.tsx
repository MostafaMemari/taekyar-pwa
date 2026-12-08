"use client";

import { Toaster } from "@yusufceng1z/ding-react";
import { useThemeStore } from "@/lib/theme-store";

export { toast } from "@yusufceng1z/ding-react";

export function DingToaster() {
  const resolvedMode = useThemeStore((state) => state.resolvedMode);
  return <Toaster position="top-center" theme={resolvedMode} />;
}
