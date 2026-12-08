import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "src");
const GLOBALS_CSS = path.join(ROOT, "src/app/globals.css");
const THEME_FILE = "src/lib/theme.ts";

const errors = [];

function report(rule, file, line, detail) {
  errors.push({ rule, file, line, detail });
}

function relative(file) {
  return path.relative(ROOT, file).split(path.sep).join("/");
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    if (/\.(ts|tsx)$/.test(entry.name)) return [full];
    return [];
  });
}

function eachMatch(line, regex, callback) {
  for (const match of line.matchAll(regex)) callback(match);
}

// Documented exceptions, see docs/UI_STANDARDS.md §3.
const RAW_TEXT_SIZE_EXCEPTIONS = new Map([["src/components/shared/taekyar-mark.tsx", new Set(["15px", "12px"])]]);

const TRACKING_EXCEPTIONS = new Set([
  "src/components/shared/step-one-fields.tsx",
  "src/features/auth/forms/complete-profile-form.tsx",
  "src/features/auth/forms/login-form.tsx",
  "src/features/auth/forms/signup-mobile-form.tsx",
  "src/features/coach/components/profile/coach-profile-form.tsx",
  "src/features/coach/components/students/invite-form.tsx",
  "src/features/coach/components/students/student-personal-fields.tsx",
]);

const HEX_COLOR_EXCEPTIONS = new Set([
  "src/components/shared/taekyar-mark.tsx",
  "src/components/ui/chart.tsx",
  "src/features/auth/forms/coach-signup-form.tsx",
  "src/features/coach/components/profile/coach-profile-form.tsx",
]);

// The verified-check mark keeps the platform's blue badge; it is artwork, not a theme surface.
const PALETTE_COLOR_EXCEPTIONS = new Map([["src/features/coach/components/students/students-list-item.tsx", new Set(["fill-sky-600"])]]);

const PALETTE_COLOR =
  /(?:^|[\s"'`])((?:bg|text|border|ring|from|to|via|fill|stroke)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|[1-9]00|950))\b/g;
const RAW_TEXT_SIZE = /text-\[([0-9.]+)px\]/g;
const MIN_TEXT_PX = 11;
const LEGACY_WEIGHT = /\bfont-(?:normal|semibold|extrabold|black)\b/g;
const PRIMITIVE_UTILITY_SIZE = /\btext-(?:sm|xs)\b/g;
const TRACKING = /\btracking-(?:tighter|tight|wide|wider|widest)\b/g;
const FIXED_RADIUS = /\brounded-(?:xl|2xl|3xl)\b/g;
const HEX_COLOR = /#[0-9a-fA-F]{3,8}\b/g;

const themeSource = readFileSync(path.join(ROOT, THEME_FILE), "utf8");

function parsePresetRegistry(source) {
  const registryStart = source.indexOf("export const DESIGN_PRESETS = [");
  const registryEnd = source.indexOf("] as const", registryStart);
  if (registryStart === -1 || registryEnd === -1) return null;

  const registrySource = source.slice(registryStart, registryEnd);
  return [...registrySource.matchAll(/\{[\s\S]*?\}/g)]
    .map((match) => match[0])
    .map((entry) => {
      const id = entry.match(/id:\s*"([^"]+)"/)?.[1];
      const attribute = entry.match(/attribute:\s*(null|"([^"]+)")/);
      return {
        id,
        attribute: attribute ? (attribute[1] === "null" ? null : attribute[2]) : undefined,
      };
    })
    .filter((entry) => entry.id);
}

const registeredPresets = parsePresetRegistry(themeSource);

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const presetNames = [
  ...new Set((registeredPresets ?? []).flatMap((preset) => [preset.id, preset.attribute].filter((value) => typeof value === "string"))),
];
const PRESET_LITERAL = presetNames.length > 0 ? new RegExp(`["'](?:${presetNames.map(escapeRegExp).join("|")})["']`, "g") : /(?!)/g;

for (const file of walk(SRC)) {
  const rel = relative(file);
  const lines = readFileSync(file, "utf8").split(/\r?\n/);

  for (const [index, line] of lines.entries()) {
    const lineNumber = index + 1;
    const isUiPrimitive = rel.startsWith("src/components/ui/");
    const isTsx = file.endsWith(".tsx");

    eachMatch(line, RAW_TEXT_SIZE, (match) => {
      if (Number(match[1]) < MIN_TEXT_PX) {
        report("tiny-text", rel, lineNumber, `\`${match[0]}\` is below the ${MIN_TEXT_PX}px floor`);
        return;
      }
      const allowed = RAW_TEXT_SIZE_EXCEPTIONS.get(rel);
      if (!allowed?.has(`${match[1]}px`)) {
        report("raw-text-size", rel, lineNumber, `\`${match[0]}\` is not a documented exception`);
      }
    });

    eachMatch(line, LEGACY_WEIGHT, (match) => {
      report("legacy-weight", rel, lineNumber, `\`${match[0]}\` is retired; use a .type-* role`);
    });

    if (isUiPrimitive) {
      eachMatch(line, PRIMITIVE_UTILITY_SIZE, (match) => {
        report("primitive-utility-size", rel, lineNumber, `\`${match[0]}\` bypasses the role tokens`);
      });
    }

    eachMatch(line, TRACKING, (match) => {
      if (!TRACKING_EXCEPTIONS.has(rel)) {
        report("tracking", rel, lineNumber, `\`${match[0]}\` is only allowed on numeric/Latin fields`);
      }
    });

    if (!isUiPrimitive) {
      eachMatch(line, FIXED_RADIUS, (match) => {
        report("fixed-radius", rel, lineNumber, `\`${match[0]}\` bypasses --ui-* radius tokens`);
      });
    }

    eachMatch(line, PALETTE_COLOR, (match) => {
      const allowed = PALETTE_COLOR_EXCEPTIONS.get(rel);
      if (allowed?.has(match[1])) return;
      report("palette-color", rel, lineNumber, `\`${match[1]}\` bypasses semantic color tokens`);
    });

    if (isTsx && !HEX_COLOR_EXCEPTIONS.has(rel) && !/href=|url\(#/.test(line)) {
      eachMatch(line, HEX_COLOR, (match) => {
        report("raw-hex-color", rel, lineNumber, `\`${match[0]}\` is a raw color literal`);
      });
    }

    if (rel !== THEME_FILE) {
      const mentionsPreset = /preset|data-preset|DESIGN_PRESETS/i.test(line);
      eachMatch(line, PRESET_LITERAL, (match) => {
        if (!mentionsPreset) return;
        report("preset-literal", rel, lineNumber, `${match[0]} is registry data; use DESIGN_PRESETS`);
      });
    }
  }
}

const css = readFileSync(GLOBALS_CSS, "utf8");

function valuesOf(token) {
  return [...css.matchAll(new RegExp(`${token}:\\s*([^;]+);`, "g"))].map((match) => match[1].trim());
}

const cardTitleWeights = valuesOf("--ui-card-title-weight");
if (cardTitleWeights.length === 0) {
  report("card-title-weight", "src/app/globals.css", 0, "--ui-card-title-weight is not declared");
}
for (const value of cardTitleWeights) {
  if (value !== "700") report("card-title-weight", "src/app/globals.css", 0, `expected 700, found ${value}`);
}

const headingWeights = valuesOf("--ui-heading-weight");
if (headingWeights.length === 0) {
  report("heading-weight", "src/app/globals.css", 0, "--ui-heading-weight is not declared");
}
for (const value of headingWeights) {
  if (value === "900") report("heading-weight", "src/app/globals.css", 0, "900 is retired");
}

const headingTracking = valuesOf("--ui-heading-tracking");
if (headingTracking.length === 0) {
  report("heading-tracking", "src/app/globals.css", 0, "--ui-heading-tracking is not declared");
}
for (const value of headingTracking) {
  if (value !== "0") report("heading-tracking", "src/app/globals.css", 0, `expected 0, found ${value}`);
}

if (!registeredPresets) {
  report("preset-registry", THEME_FILE, 0, "DESIGN_PRESETS registry could not be parsed");
} else {
  const presets = registeredPresets;
  const ids = new Set();
  const attributes = new Set();
  let defaultCount = 0;

  if (presets.length === 0) report("preset-registry", THEME_FILE, 0, "no presets found");
  presets.forEach((preset, index) => {
    if (ids.has(preset.id)) report("preset-registry", THEME_FILE, 0, `duplicate id ${preset.id}`);
    ids.add(preset.id);

    if (preset.attribute === undefined) {
      report("preset-registry", THEME_FILE, 0, `preset ${preset.id} has no attribute`);
      return;
    }

    if (preset.attribute === null) {
      defaultCount += 1;
      if (index !== 0) report("preset-registry", THEME_FILE, 0, "the default preset must be first");
      return;
    }

    if (attributes.has(preset.attribute)) report("preset-registry", THEME_FILE, 0, `duplicate attribute ${preset.attribute}`);
    attributes.add(preset.attribute);

    if (!css.includes(`[data-preset="${preset.attribute}"] {`)) {
      report("preset-registry", "src/app/globals.css", 0, `missing light block for ${preset.attribute}`);
    }
    if (!css.includes(`.dark[data-preset="${preset.attribute}"] {`)) {
      report("preset-registry", "src/app/globals.css", 0, `missing dark block for ${preset.attribute}`);
    }
  });

  if (defaultCount !== 1) report("preset-registry", THEME_FILE, 0, "exactly one default (attribute null) is required");

  for (const match of css.matchAll(/\[data-preset="([^"]+)"\]/g)) {
    if (!attributes.has(match[1])) {
      report("preset-registry", "src/app/globals.css", 0, `CSS block \`${match[0]}\` has no registry entry`);
    }
  }
}

if (errors.length > 0) {
  for (const error of errors) {
    const location = error.line > 0 ? `${error.file}:${error.line}` : error.file;
    console.error(`${location} [${error.rule}] ${error.detail}`);
  }
  console.error(`\nUI standards guard failed with ${errors.length} issue(s).`);
  process.exit(1);
}

console.log("UI standards guard passed: 0 forbidden typography, appearance or preset hardcodes.");
