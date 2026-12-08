import { authRequest } from "@/features/auth/api";
import type { Gender, WeightClassSuggestion } from "@/features/coach/types";

export function calculateWeightClass(input: { ageCategoryId: string; gender: Gender; weightKg: number }): Promise<WeightClassSuggestion> {
  return authRequest<WeightClassSuggestion>("weight-class/calculate", { method: "post", json: input });
}
