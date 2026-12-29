import type { StudentBeltKey } from "@/lib/student-belts";

const LEGACY_ROUTE_DESCRIPTIONS: Partial<Record<StudentBeltKey, string>> = {
  yellow: "حداقل ۲ ماه تمرین پس از کمربند قبلی",
  green: "حداقل ۳ ماه تمرین پس از کمربند قبلی",
  blue: "حداقل ۴ ماه تمرین پس از کمربند قبلی",
};

export function legacyBeltAssignDescription(belt: StudentBeltKey) {
  return LEGACY_ROUTE_DESCRIPTIONS[belt] ?? "";
}

export const GENDER_OPTIONS = [
  { value: "MALE", label: "آقا" },
  { value: "FEMALE", label: "خانم" },
] as const;
