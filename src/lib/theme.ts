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
  orange: "linear-gradient(135deg, #fb923c, #ea580c)",
  gold: "linear-gradient(135deg, #fbbf24, #d97706)",
  emerald: "linear-gradient(135deg, #34d399, #059669)",
  blue: "linear-gradient(135deg, #60a5fa, #2563eb)",
};

export type ThemeMode = "light" | "dark";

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
} as const;

export const META_THEME_COLORS = { dark: "#000000", light: "#ffffff" } as const;

export const THEME_INIT_SOURCE = `!function(){try{var d=document.documentElement,t=localStorage.getItem("${STORAGE_KEYS.theme}"),m=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches;if(t==="dark"||(!t&&m))d.classList.add("dark");var c=document.querySelector('meta[name="theme-color"]');if(c)c.setAttribute("content",d.classList.contains("dark")?"${META_THEME_COLORS.dark}":"${META_THEME_COLORS.light}");var a=localStorage.getItem("${STORAGE_KEYS.accent}");if(a)d.setAttribute("data-accent",a);var r=localStorage.getItem("${STORAGE_KEYS.radius}");if(r)d.style.setProperty("--radius",r);var f=localStorage.getItem("${STORAGE_KEYS.font}");if(f)d.setAttribute("data-font",f)}catch(e){}}();`;

function applyMetaThemeColor(mode: ThemeMode) {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", META_THEME_COLORS[mode]);
}

export function applyTheme(mode: ThemeMode) {
  document.documentElement.classList.toggle("dark", mode === "dark");
  applyMetaThemeColor(mode);

  try {
    localStorage.setItem(STORAGE_KEYS.theme, mode);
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

  if (option.id === "default") document.documentElement.style.removeProperty("--radius");
  else document.documentElement.style.setProperty("--radius", option.value);

  try {
    if (option.id === "default") localStorage.removeItem(STORAGE_KEYS.radius);
    else localStorage.setItem(STORAGE_KEYS.radius, option.value);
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
