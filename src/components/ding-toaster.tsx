"use client";

import { toast as baseToast, Toaster } from "@yusufceng1z/ding-react";
import { useThemeStore } from "@/lib/theme-store";

type ToastOptions = NonNullable<Parameters<typeof baseToast.success>[1]>;

function withUniqueId(options?: ToastOptions): ToastOptions {
  return { ...options, id: options?.id ?? crypto.randomUUID() };
}

export const toast: typeof baseToast = {
  ...baseToast,
  show: (type, title, options) => baseToast.show(type, title, withUniqueId(options)),
  success: (title, options) => baseToast.success(title, withUniqueId(options)),
  error: (title, options) => baseToast.error(title, withUniqueId(options)),
  warning: (title, options) => baseToast.warning(title, withUniqueId(options)),
  info: (title, options) => baseToast.info(title, withUniqueId(options)),
  loading: (title, options) => baseToast.loading(title, withUniqueId(options)),
};

export function DingToaster() {
  const resolvedMode = useThemeStore((state) => state.resolvedMode);
  return <Toaster position="top-center" theme={resolvedMode} />;
}
