import { authRequest } from "@/features/auth/api";
import type { Gender } from "@/features/coach/lib/coach-data";

export type WeightClassCalculation = {
  weightClass: { id: string; label: string; minWeightKg: number; maxWeightKg: number | null };
  effectiveMaxWeightKg: number | null;
  allowanceKg: number;
};

export function calculateWeightClass(input: { ageCategoryId: string; gender: Gender; weightKg: number }): Promise<WeightClassCalculation> {
  return authRequest<WeightClassCalculation>("weight-class/calculate", { method: "post", json: input });
}
