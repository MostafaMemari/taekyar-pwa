import { WEEK_DAY_META, WEEK_DAY_ORDER } from "@/features/coach/lib/coach-data";
import type { WeekDay } from "@/features/coach/types";

export const SESSION_DAY_OPTIONS: { value: WeekDay; label: string }[] = WEEK_DAY_ORDER.map((value) => ({
  value,
  label: WEEK_DAY_META[value].label,
}));
