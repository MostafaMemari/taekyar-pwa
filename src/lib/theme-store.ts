"use client";

import { create } from "zustand";
import {
  ACCENTS,
  type AccentId,
  applyAccent,
  applyDesignPreset,
  applyFont,
  applyRadius,
  applyTabBar,
  applyTheme,
  DESIGN_PRESETS,
  type DesignPresetId,
  FONTS,
  type FontId,
  RADII,
  type RadiusId,
  type ResolvedThemeMode,
  resolveMode,
  STORAGE_KEYS,
  type ThemeMode,
} from "@/lib/theme";

type ThemeState = {
  mode: ThemeMode;
  resolvedMode: ResolvedThemeMode;
  accent: AccentId;
  radius: RadiusId | null;
  font: FontId;
  preset: DesignPresetId;
  tabBar: boolean;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  setAccent: (accent: AccentId) => void;
  setRadius: (radius: RadiusId) => void;
  setFont: (font: FontId) => void;
  setPreset: (preset: DesignPresetId) => void;
  setTabBar: (visible: boolean) => void;
  sync: () => void;
};

function readModePreference(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEYS.theme);
    if (stored === "light" || stored === "dark" || stored === "system") return stored;
  } catch {}

  return "system";
}

function readResolvedMode(): ResolvedThemeMode {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function readAccent(): AccentId {
  const value = document.documentElement.getAttribute("data-accent") as AccentId | null;
  return value && ACCENTS.some((option) => option.id === value) ? value : "crimson";
}

function readRadius(): RadiusId | null {
  const inline = document.documentElement.style.getPropertyValue("--radius").trim();
  if (inline) return RADII.find((option) => option.value === inline)?.id ?? null;

  const effective = window.getComputedStyle(document.documentElement).getPropertyValue("--radius").trim();
  return RADII.find((option) => option.value === effective)?.id ?? null;
}

function readFont(): FontId {
  const value = document.documentElement.getAttribute("data-font") as FontId | null;
  return value && FONTS.some((option) => option.id === value) ? value : "vazirmatn";
}

function readPreset(): DesignPresetId {
  const value = document.documentElement.getAttribute("data-preset") as DesignPresetId | null;
  return value && DESIGN_PRESETS.some((option) => option.id === value) ? value : "graphite";
}

function readTabBar(): boolean {
  return document.documentElement.getAttribute("data-tabbar") !== "off";
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: "system",
  resolvedMode: "light",
  accent: "crimson",
  radius: "default",
  font: "vazirmatn",
  preset: "graphite",
  tabBar: true,
  setMode: (mode) => {
    applyTheme(mode);
    set({ mode, resolvedMode: resolveMode(mode) });
  },
  toggleMode: () => get().setMode(get().resolvedMode === "dark" ? "light" : "dark"),
  setAccent: (accent) => {
    applyAccent(accent);
    set({ accent });
  },
  setRadius: (radius) => {
    applyRadius(radius);
    set({ radius });
  },
  setFont: (font) => {
    applyFont(font);
    set({ font });
  },
  setPreset: (preset) => {
    applyDesignPreset(preset);
    set({ preset, radius: readRadius() });
  },
  setTabBar: (visible) => {
    applyTabBar(visible);
    set({ tabBar: visible });
  },
  sync: () =>
    set({
      mode: readModePreference(),
      resolvedMode: readResolvedMode(),
      accent: readAccent(),
      radius: readRadius(),
      font: readFont(),
      preset: readPreset(),
      tabBar: readTabBar(),
    }),
}));
