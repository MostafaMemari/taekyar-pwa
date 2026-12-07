export const ACCENTS = [
  { id: "crimson", label: "قرمز" },
  { id: "orange", label: "نارنجی" },
  { id: "gold", label: "طلایی" },
  { id: "emerald", label: "زمردی" },
  { id: "blue", label: "آبی" },
] as const;

export type AccentId = (typeof ACCENTS)[number]["id"];

export const ACCENT_SWATCH: Record<AccentId, string> = {
  crimson: "linear-gradient(135deg, #fb7185, #e11d48)",
  orange: "linear-gradient(135deg, #ea580c, #c2410c)",
  gold: "linear-gradient(135deg, #d97706, #b45309)",
  emerald: "linear-gradient(135deg, #059669, #047857)",
  blue: "linear-gradient(135deg, #60a5fa, #2563eb)",
};

export type ThemeMode = "light" | "dark" | "system";

export type ResolvedThemeMode = Exclude<ThemeMode, "system">;

export const DESIGN_PRESETS = [
  { id: "graphite", label: "گرافیت", hint: "خط های نازک" },
  { id: "glass", label: "شیشه ای", hint: "لایه های شفاف" },
  { id: "saffron", label: "زعفرانی", hint: "بروتالیست" },
  { id: "pomegranate", label: "اناری", hint: "نرم و گرد" },
  { id: "editorial", label: "تحریریه", hint: "کاغذ و تیتر" },
] as const;

export type DesignPresetId = (typeof DESIGN_PRESETS)[number]["id"];

export const DESIGN_PRESET_SWATCH: Record<DesignPresetId, string> = {
  graphite: "linear-gradient(135deg, #f3f4f6, #4b5563)",
  glass: "linear-gradient(135deg, #dbeafe, #93c5fd 45%, #ffffff)",
  saffron: "linear-gradient(135deg, #fde68a, #f59e0b)",
  pomegranate: "linear-gradient(135deg, #fecdd3, #9f1239)",
  editorial: "linear-gradient(135deg, #f5efe2, #6b5b3e)",
};

export const RADII = [
  { id: "compact", label: "کم", value: "0.5rem" },
  { id: "default", label: "معمولی", value: "0.625rem" },
  { id: "round", label: "گرد", value: "0.875rem" },
] as const;

export type RadiusId = (typeof RADII)[number]["id"];

export const FONTS = [
  { id: "vazirmatn", label: "وزیرمتن", family: "Vazirmatn" },
  { id: "iranyekan", label: "ایران یکان", family: "IRANYekan" },
] as const;

export type FontId = (typeof FONTS)[number]["id"];

export const STORAGE_KEYS = {
  theme: "ty-theme",
  accent: "ty-accent",
  radius: "ty-radius",
  font: "ty-font",
  preset: "ty-preset",
  tabBar: "ty-tabbar",
} as const;

export const META_THEME_COLORS = { dark: "#000000", light: "#ffffff" } as const;

export const THEME_INIT_SOURCE = `!function(){try{var d=document.documentElement,t=localStorage.getItem("${STORAGE_KEYS.theme}"),m=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches;if(t==="dark"||(t!=="light"&&m))d.classList.add("dark");var c=document.querySelector('meta[name="theme-color"]');if(c)c.setAttribute("content",d.classList.contains("dark")?"${META_THEME_COLORS.dark}":"${META_THEME_COLORS.light}");var a=localStorage.getItem("${STORAGE_KEYS.accent}");if(a)d.setAttribute("data-accent",a);var r=localStorage.getItem("${STORAGE_KEYS.radius}");if(r)d.style.setProperty("--radius",r);var f=localStorage.getItem("${STORAGE_KEYS.font}");if(f)d.setAttribute("data-font",f);var p=localStorage.getItem("${STORAGE_KEYS.preset}");if(p&&["glass","saffron","pomegranate","editorial"].indexOf(p)>-1)d.setAttribute("data-preset",p);var h=localStorage.getItem("${STORAGE_KEYS.tabBar}");if(h==="off")d.setAttribute("data-tabbar","off")}catch(e){}}();`;

function applyMetaThemeColor(mode: ResolvedThemeMode) {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", META_THEME_COLORS[mode]);
}

export function resolveMode(mode: ThemeMode): ResolvedThemeMode {
  if (mode !== "system") return mode;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(mode: ThemeMode) {
  const resolved: ResolvedThemeMode = resolveMode(mode);

  document.documentElement.classList.toggle("dark", resolved === "dark");
  applyMetaThemeColor(resolved);

  try {
    localStorage.setItem(STORAGE_KEYS.theme, mode);
  } catch {}
}

export function applyDesignPreset(preset: DesignPresetId) {
  if (preset === "graphite") {
    document.documentElement.removeAttribute("data-preset");
  } else {
    document.documentElement.setAttribute("data-preset", preset);
  }

  try {
    if (preset === "graphite") localStorage.removeItem(STORAGE_KEYS.preset);
    else localStorage.setItem(STORAGE_KEYS.preset, preset);
  } catch {}
}

export function applyAccent(accent: AccentId) {
  if (accent === "crimson") {
    document.documentElement.removeAttribute("data-accent");
  } else {
    document.documentElement.setAttribute("data-accent", accent);
  }

  try {
    if (accent === "crimson") localStorage.removeItem(STORAGE_KEYS.accent);
    else localStorage.setItem(STORAGE_KEYS.accent, accent);
  } catch {}
}

export function applyRadius(radius: RadiusId) {
  const option = RADII.find((item) => item.id === radius) ?? RADII[1];

  document.documentElement.style.setProperty("--radius", option.value);

  try {
    localStorage.setItem(STORAGE_KEYS.radius, option.value);
  } catch {}
}

export function applyFont(font: FontId) {
  if (font === "vazirmatn") {
    document.documentElement.removeAttribute("data-font");
  } else {
    document.documentElement.setAttribute("data-font", font);
  }

  try {
    if (font === "vazirmatn") localStorage.removeItem(STORAGE_KEYS.font);
    else localStorage.setItem(STORAGE_KEYS.font, font);
  } catch {}
}

export function applyTabBar(visible: boolean) {
  if (visible) {
    document.documentElement.removeAttribute("data-tabbar");
  } else {
    document.documentElement.setAttribute("data-tabbar", "off");
  }

  try {
    if (visible) localStorage.removeItem(STORAGE_KEYS.tabBar);
    else localStorage.setItem(STORAGE_KEYS.tabBar, "off");
  } catch {}
}
