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

export type DesignPresetDefinition = {
  id: string;
  label: string;
  hint: string;
  swatch: string;
  /** Value of the `data-preset` attribute. `null` marks the default preset, applied by removing the attribute. */
  attribute: string | null;
};

export const DESIGN_PRESETS = [
  {
    id: "graphite",
    label: "گرافیت",
    hint: "خط های نازک",
    swatch: "linear-gradient(135deg, #f3f4f6, #4b5563)",
    attribute: null,
  },
  {
    id: "glass",
    label: "شیشه ای",
    hint: "لایه های شفاف",
    swatch: "linear-gradient(135deg, #dbeafe, #93c5fd 45%, #ffffff)",
    attribute: "glass",
  },
  {
    id: "pomegranate",
    label: "انار",
    hint: "نرم و گرد",
    swatch: "linear-gradient(135deg, #fecdd3, #9f1239)",
    attribute: "pomegranate",
  },
] as const satisfies readonly DesignPresetDefinition[];

export type DesignPresetId = (typeof DESIGN_PRESETS)[number]["id"];

/** The registry order is part of the contract: the default preset (attribute `null`) always comes first. */
export const DEFAULT_DESIGN_PRESET = DESIGN_PRESETS[0];
export const DEFAULT_DESIGN_PRESET_ID: DesignPresetId = DEFAULT_DESIGN_PRESET.id;

/** Registry-derived map of stored preset id to `data-preset` attribute; the attribute-less default is never stored. */
const PRESET_ATTRIBUTE_BY_ID: Record<string, string> = {};
for (const preset of DESIGN_PRESETS) {
  if (preset.attribute !== null) PRESET_ATTRIBUTE_BY_ID[preset.id] = preset.attribute;
}

function assertDesignPresetRegistry() {
  const ids = new Set<string>();
  const attributes = new Set<string>();
  let defaults = 0;

  for (const preset of DESIGN_PRESETS) {
    if (ids.has(preset.id)) throw new Error(`Duplicate design preset id: ${preset.id}`);
    ids.add(preset.id);

    if (preset.attribute === null) {
      defaults += 1;
      continue;
    }

    if (attributes.has(preset.attribute)) throw new Error(`Duplicate design preset attribute: ${preset.attribute}`);
    attributes.add(preset.attribute);
  }

  if (defaults !== 1) throw new Error("Exactly one design preset must be the attribute-less default");
  if (DESIGN_PRESETS[0].attribute !== null) throw new Error("The default design preset must be first in DESIGN_PRESETS");
}

assertDesignPresetRegistry();

/** Custom properties every non-default preset must declare; graphite is validated against `:root`. */
export const PRESET_REQUIRED_TOKENS = [
  "--canvas",
  "--surface",
  "--surface-2",
  "--line-1",
  "--line-3",
  "--field-bg",
  "--field-line",
  "--card-line",
  "--radius",
  "--ui-card-bg",
  "--ui-card-radius",
  "--ui-control-radius",
  "--ui-button-radius",
  "--ui-nav-bg",
  "--ui-nav-radius",
  "--ui-sheet-radius",
] as const;

export const PRESET_DARK_REQUIRED_TOKENS = ["--canvas", "--surface"] as const;

export type DesignPresetValidationIssue = {
  preset: DesignPresetId;
  mode: "light" | "dark";
  token: string;
};

function collectStyleRules(): CSSStyleRule[] {
  const collected: CSSStyleRule[] = [];
  const visit = (list: CSSRuleList) => {
    for (const rule of Array.from(list)) {
      if ("selectorText" in rule) collected.push(rule as CSSStyleRule);
      const nested = (rule as CSSGroupingRule).cssRules;
      if (nested) visit(nested);
    }
  };

  for (const sheet of Array.from(document.styleSheets)) {
    try {
      visit(sheet.cssRules);
    } catch {}
  }

  return collected;
}

function declaredTokens(rules: CSSStyleRule[], selector: string): Set<string> {
  const tokens = new Set<string>();

  for (const rule of rules) {
    if (!rule.selectorText.split(",").some((part) => part.trim() === selector)) continue;
    for (let index = 0; index < rule.style.length; index += 1) {
      const name = rule.style.item(index);
      if (name.startsWith("--")) tokens.add(name);
    }
  }

  return tokens;
}

/** Development guard: every preset must ship the tokens the component layer depends on. */
export function validateDesignPresets(): DesignPresetValidationIssue[] {
  if (typeof document === "undefined") return [];

  const rules = collectStyleRules();
  if (rules.length === 0) return [];

  const issues: DesignPresetValidationIssue[] = [];

  for (const preset of DESIGN_PRESETS) {
    const lightSelector = preset.attribute === null ? ":root" : `[data-preset="${preset.attribute}"]`;
    const darkSelector = preset.attribute === null ? ".dark" : `.dark[data-preset="${preset.attribute}"]`;
    const lightTokens = declaredTokens(rules, lightSelector);
    const darkTokens = declaredTokens(rules, darkSelector);

    for (const token of PRESET_REQUIRED_TOKENS) {
      if (!lightTokens.has(token)) issues.push({ preset: preset.id, mode: "light", token });
    }
    for (const token of PRESET_DARK_REQUIRED_TOKENS) {
      if (!darkTokens.has(token)) issues.push({ preset: preset.id, mode: "dark", token });
    }
  }

  return issues;
}

export const FONTS = [
  { id: "vazirmatn", label: "وزیرمتن", family: "Vazirmatn" },
  { id: "iranyekan", label: "ایران یکان", family: "IRANYekan" },
] as const;

export type FontId = (typeof FONTS)[number]["id"];

export const STORAGE_KEYS = {
  theme: "ty-theme",
  accent: "ty-accent",
  font: "ty-font",
  preset: "ty-preset",
  tabBar: "ty-tabbar",
} as const;

export const META_THEME_COLORS = { dark: "#000000", light: "#ffffff" } as const;

export const THEME_INIT_SOURCE = `!function(){try{var d=document.documentElement,t=localStorage.getItem("${STORAGE_KEYS.theme}"),m=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches;if(t==="dark"||(t!=="light"&&m))d.classList.add("dark");var c=document.querySelector('meta[name="theme-color"]');if(c)c.setAttribute("content",d.classList.contains("dark")?"${META_THEME_COLORS.dark}":"${META_THEME_COLORS.light}");var a=localStorage.getItem("${STORAGE_KEYS.accent}");if(a)d.setAttribute("data-accent",a);var f=localStorage.getItem("${STORAGE_KEYS.font}");if(f)d.setAttribute("data-font",f);var p=localStorage.getItem("${STORAGE_KEYS.preset}"),pm=${JSON.stringify(PRESET_ATTRIBUTE_BY_ID)};if(p&&Object.prototype.hasOwnProperty.call(pm,p))d.setAttribute("data-preset",pm[p]);var h=localStorage.getItem("${STORAGE_KEYS.tabBar}");if(h==="off")d.setAttribute("data-tabbar","off")}catch(e){}}();`;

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
  const definition = DESIGN_PRESETS.find((option) => option.id === preset) ?? DEFAULT_DESIGN_PRESET;

  if (definition.attribute === null) {
    document.documentElement.removeAttribute("data-preset");
  } else {
    document.documentElement.setAttribute("data-preset", definition.attribute);
  }

  try {
    if (definition.attribute === null) localStorage.removeItem(STORAGE_KEYS.preset);
    else localStorage.setItem(STORAGE_KEYS.preset, definition.id);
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
