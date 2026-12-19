"use client";

import { useState } from "react";

export function useSheetView<V>(open: boolean, initial: V, onOpen?: () => void) {
  const [view, setView] = useState(initial);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setView(initial);
      onOpen?.();
    }
  }
  return { view, setView };
}
