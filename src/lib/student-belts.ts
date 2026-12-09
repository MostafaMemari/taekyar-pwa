import type { BeltOption, BeltOptionGroup } from "@/components/shared/belt-picker";
import { toPersianDigits } from "@/lib/digits";

export type ColorBeltKey = "white" | "yellow" | "green" | "blue" | "red";
export type PoomBeltKey = `poom-${1 | 2 | 3 | 4}`;
export type DanBeltKey = `dan-${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10}`;
export type StudentBeltKey = ColorBeltKey | PoomBeltKey | DanBeltKey;

export type StudentBeltMeta = {
  label: string;
  color: string;
  bottomColor?: string;
  outline?: string;
  stripeCount: number;
  rank: number;
};

const COLOR_BELTS: readonly (BeltOption & { rank: number })[] = [
  { value: "white", label: "سفید", color: "#F3F4F6", outline: "#D1D5DB", knotColor: "#E5E7EB", rank: 0 },
  { value: "yellow", label: "زرد", color: "#FBBF24", knotColor: "#F59E0B", rank: 1 },
  { value: "green", label: "سبز", color: "#22C55E", knotColor: "#16A34A", rank: 2 },
  { value: "blue", label: "آبی", color: "#3B82F6", knotColor: "#2563EB", rank: 3 },
  { value: "red", label: "قرمز", color: "#EF4444", knotColor: "#DC2626", rank: 4 },
];

const POOM_RANKS = [1, 2, 3, 4] as const;
const DAN_RANKS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

const POOM_BELTS: readonly (BeltOption & { rank: number })[] = POOM_RANKS.map((rank) => ({
  value: `poom-${rank}`,
  label: `پوم ${toPersianDigits(String(rank))}`,
  color: "#1F2937",
  bottomColor: "#DC2626",
  knotColor: "#111827",
  stripes: rank,
  rank: 5 + rank,
}));

const DAN_BELTS: readonly (BeltOption & { rank: number })[] = DAN_RANKS.map((rank) => ({
  value: `dan-${rank}`,
  label: `دان ${toPersianDigits(String(rank))}`,
  color: "#1F2937",
  knotColor: "#111827",
  stripes: rank,
  rank: 9 + rank,
}));

export const STUDENT_BELT_GROUPS: BeltOptionGroup[] = [
  { value: "color", label: "رنگی", columns: 3, options: COLOR_BELTS },
  { value: "poom", label: "پوم", columns: 3, options: POOM_BELTS },
  { value: "dan", label: "دان", columns: 3, options: DAN_BELTS },
];

export const COLOR_BELT_KEYS: ColorBeltKey[] = ["white", "yellow", "green", "blue", "red"];

const BELT_META: Record<string, StudentBeltMeta> = Object.fromEntries(
  [...COLOR_BELTS, ...POOM_BELTS, ...DAN_BELTS].map((option) => [
    option.value,
    {
      label: option.label,
      color: option.color,
      bottomColor: option.bottomColor,
      outline: option.outline,
      stripeCount: option.stripes ?? 0,
      rank: option.rank,
    },
  ]),
);

export function getStudentBeltMeta(belt: StudentBeltKey): StudentBeltMeta {
  return BELT_META[belt] ?? BELT_META.white;
}

export function studentBeltLabel(belt: StudentBeltKey) {
  return getStudentBeltMeta(belt).label;
}

export function isPoomBelt(belt: StudentBeltKey): belt is PoomBeltKey {
  return belt.startsWith("poom-");
}

export function isDanBelt(belt: StudentBeltKey): belt is DanBeltKey {
  return belt.startsWith("dan-");
}

export function isRankBelt(belt: StudentBeltKey) {
  return isPoomBelt(belt) || isDanBelt(belt);
}

export function beltRank(belt: StudentBeltKey) {
  return getStudentBeltMeta(belt).rank;
}

export function beltDotStyle(belt: StudentBeltKey) {
  const meta = getStudentBeltMeta(belt);
  if (!meta.bottomColor) return { backgroundColor: meta.color };
  return { background: `linear-gradient(to bottom, ${meta.color} 50%, ${meta.bottomColor} 50%)` };
}

export function beltAvatarStyle(belt: StudentBeltKey) {
  const meta = getStudentBeltMeta(belt);

  if (belt === "white") {
    return {
      background: "linear-gradient(170deg, #ffffff 0%, #e8ecf1 58%, #cbd5e1 100%)",
      color: "#334155",
      boxShadow: "inset 0 0 0 1px rgb(15 23 42 / 0.10), inset 0 1px 0 rgb(255 255 255 / 0.9)",
    };
  }

  if (belt === "yellow") {
    return {
      background: "linear-gradient(170deg, #fde68a 0%, #fbbf24 55%, #f59e0b 100%)",
      color: "#422006",
      boxShadow: "inset 0 0 0 1px rgb(120 53 15 / 0.16), inset 0 1px 0 rgb(255 255 255 / 0.55)",
    };
  }

  // Deepen the belt color so the white monogram clears AA on every rank, and split poom/dan
  // the way the real belt is: black above, red below.
  const top = `color-mix(in oklab, ${meta.color} 56%, #0f172a)`;
  const bottom = meta.bottomColor
    ? `color-mix(in oklab, ${meta.bottomColor} 54%, #0f172a)`
    : `color-mix(in oklab, ${meta.color} 42%, #0f172a)`;
  const sheen = "linear-gradient(145deg, rgb(255 255 255 / 0.20) 0%, rgb(255 255 255 / 0) 46%)";

  return {
    background: `${sheen}, ${
      meta.bottomColor ? `linear-gradient(180deg, ${top} 0 52%, ${bottom} 52% 100%)` : `linear-gradient(170deg, ${top} 0%, ${bottom} 100%)`
    }`,
    color: "#ffffff",
    boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.16), inset 0 1px 0 rgb(255 255 255 / 0.3)",
  };
}

const COLOR_PROGRESSION: Partial<Record<StudentBeltKey, StudentBeltKey>> = {
  white: "yellow",
  yellow: "green",
  green: "blue",
  blue: "red",
};

export function nextStudentBelt(belt: StudentBeltKey, age: number): StudentBeltKey | null {
  const colorNext = COLOR_PROGRESSION[belt];
  if (colorNext) return colorNext;

  if (belt === "red") return age > 0 && age <= 15 ? "poom-1" : "dan-1";

  if (isPoomBelt(belt)) {
    const rank = Number(belt.slice(5));
    return rank < 4 ? (`poom-${rank + 1}` as PoomBeltKey) : "dan-4";
  }

  if (isDanBelt(belt)) {
    const rank = Number(belt.slice(4));
    return rank < 10 ? (`dan-${rank + 1}` as DanBeltKey) : null;
  }

  return null;
}

export function ageFromIso(isoDate: string | null) {
  if (!isoDate) return 0;

  const birth = new Date(isoDate);
  if (Number.isNaN(birth.getTime())) return 0;

  const today = new Date();
  const beforeBirthday =
    today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate());
  return today.getFullYear() - birth.getFullYear() - (beforeBirthday ? 1 : 0);
}
