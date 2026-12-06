import { authRequest } from "@/features/auth/api";
import type { Gender, WeightClassCalculation } from "@/features/coach/types";

export function calculateWeightClass(input: { ageCategoryId: string; gender: Gender; weightKg: number }): Promise<WeightClassCalculation> {
  return authRequest<WeightClassCalculation>("weight-class/calculate", { method: "post", json: input });
}
