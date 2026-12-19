"use client";

import { useState } from "react";

export function useSheetTarget<T>() {
  const [target, setTarget] = useState<T | null>(null);
  const [open, setOpen] = useState(false);

  const openWith = (next: T) => {
    setTarget(next);
    setOpen(true);
  };

  return { target, open, setOpen, openWith };
}
