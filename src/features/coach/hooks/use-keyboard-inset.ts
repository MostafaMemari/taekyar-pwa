"use client";

import { useSyncExternalStore } from "react";

export type KeyboardInset = { inset: number; height: number };

const MIN_KEYBOARD_INSET = 60;
let snapshot: KeyboardInset | null = null;

function getSnapshot(): KeyboardInset | null {
  const viewport = window.visualViewport;
  if (!viewport) return null;

  // The keyboard fills the gap between the visual viewport bottom and the layout viewport bottom.
  const inset = Math.round(window.innerHeight - viewport.height - viewport.offsetTop);
  const height = Math.round(viewport.height);
  if (inset < MIN_KEYBOARD_INSET) {
    snapshot = null;
    return snapshot;
  }
  if (snapshot?.inset !== inset || snapshot.height !== height) snapshot = { inset, height };
  return snapshot;
}

function subscribe(onChange: () => void) {
  const viewport = window.visualViewport;
  if (!viewport) return () => {};
  viewport.addEventListener("resize", onChange);
  viewport.addEventListener("scroll", onChange);
  return () => {
    viewport.removeEventListener("resize", onChange);
    viewport.removeEventListener("scroll", onChange);
  };
}

const noopSubscribe = () => () => {};

export function useKeyboardInset(enabled: boolean) {
  const keyboard = useSyncExternalStore(enabled ? subscribe : noopSubscribe, getSnapshot, () => null);
  return enabled ? keyboard : null;
}
