# TaekYar — Design Direction

The visual identity of TaekYar, written down so every screen stays on it. Derived from the built UI and the audit-002 direction (see `anti-slop/audit-002-2026-11-08.md`). Tokens live in `src/app/globals.css`.

## Product

A coach's companion for running a taekwondo club: students, belts, insurance, classes, attendance.

## Character

Disciplined, exact, quietly ceremonial.

## World

The dojang at contest hour: the deep navy hall, the white sheet, the red of the fight. Surfaces stay neutral (grey ramps in `globals.css`); the world shows in the navy coach band with its red brush wash, the competition-red accent and the belt motif, not in tinted backgrounds.

## Identity anchors

- **Accent.** One competition red (`--ak-*` ramp / `brand-*`, the default preset) — `#ce004f` at `--ak-600`, the brand anchor. It marks the primary action, selection and the one number that matters. It is switchable from settings, and the navy band stays fixed beneath whatever accent the user picks. The quick-access tiles reuse the semantic status tints (`danger`/`warning`/`info`/`success`) already in the token set for their icon chips; no new hue is invented for them.
- **The dark coach band.** The evening-hall moment: a deep navy band (fixed, never accent-dependent) with one competition-red brush wash sweeping in from the start corner (`coach-band` in `globals.css`). It is the single rich surface of the app; everything else stays quiet.
- **The belt motif.** `BeltStrip`, `BeltGlyph`, `BeltWatermark`, `BeltMotif` (in `src/components/shared/taekyar-mark.tsx`) appear only where rank is the subject — belt pickers, belt states, rank lines, the welcome watermark. Nowhere decorative.
- **Type.** Vazirmatn only (`public/fonts`), 400/500 with 700 for emphasis. Heavy weights (extrabold) belong to titles and tile labels; small running text stays 400/500. Persian digits via `toPersianDigits`, Latin digits in the model, `tabular-nums` on figures.
- **Radius.** Three-step preset (`کم/معمولی/گرد`) written to `--radius`; components use the shadcn semantic radii. Nested radius math: inner = outer − padding.
- **Depth.** Light theme: neutral, soft, small shadows. Dark theme: surface steps and hairlines, not shadows. Exactly one brand-colored glow is allowed per screen — today that is the `role-card-hero` welcome card.
- **Copy.** Persian-first, regular spaces (never ZWNJ), no em dashes — «،» «؛» «:» and parentheses instead. No exclamation marks, no hype, no trailing periods on labels, captions and hints. Placeholders show «ثبت نشده», numbers always compared to a reference when they claim change. Never repeat the same fact twice on one screen — badge, value and derived counters each say it once.

## Dials

- ENERGY 2 — composed, with a confident accent; never loud.
- RHYTHM 1 — one 4px rhythm, equal things equal sizes.
- MOTION 1 — color/surface transitions and one guarded entrance per page; nothing loops except live states, always `motion-safe`.

## Do not

- Do not add gradients between hues, glows beyond the one-per-screen dose, glass-with-glow cards, emoji icons or tracked uppercase labels.
- Do not introduce a second font, a second accent or decorative radials outside the coach band.
- Do not use the belt motif as decoration on unrelated screens.
