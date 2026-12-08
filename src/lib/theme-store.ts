"use client";

import { create } from "zustand";
import {
  ACCENTS,
  type AccentId,
  applyAccent,
  applyDesignPreset,
  applyFont,
  applyTabBar,
  applyTheme,
  DEFAULT_DESIGN_PRESET_ID,
  DESIGN_PRESETS,
  type DesignPresetId,
  FONTS,
  type FontId,
  type ResolvedThemeMode,
  resolveMode,
  STORAGE_KEYS,
  type ThemeMode,
} from "@/lib/theme";

type ThemeState = {
  mode: ThemeMode;
  resolvedMode: ResolvedThemeMode;
  accent: AccentId;
  font: FontId;
  preset: DesignPresetId;
  tabBar: boolean;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  setAccent: (accent: AccentId) => void;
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

function readFont(): FontId {
  const value = document.documentElement.getAttribute("data-font") as FontId | null;
  return value && FONTS.some((option) => option.id === value) ? value : "vazirmatn";
}

function readPreset(): DesignPresetId {
  const attribute = document.documentElement.getAttribute("data-preset");
  const preset = DESIGN_PRESETS.find((option) => option.attribute !== null && option.attribute === attribute);
  return preset?.id ?? DEFAULT_DESIGN_PRESET_ID;
}

function readTabBar(): boolean {
  return document.documentElement.getAttribute("data-tabbar") !== "off";
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: "system",
  resolvedMode: "light",
  accent: "crimson",
  font: "vazirmatn",
  preset: DEFAULT_DESIGN_PRESET_ID,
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
  setFont: (font) => {
    applyFont(font);
    set({ font });
  },
  setPreset: (preset) => {
    applyDesignPreset(preset);
    set({ preset });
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
      font: readFont(),
      preset: readPreset(),
      tabBar: readTabBar(),
    }),
}));
