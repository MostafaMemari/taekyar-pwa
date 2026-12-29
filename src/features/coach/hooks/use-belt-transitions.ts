import useSWR from "swr";
import { fetchBeltTransitions } from "@/features/coach/lib/student-api";
import { swrReadOptions } from "@/lib/api/swr";

export function useBeltTransitions() {
  return useSWR(["belt", "transitions"] as const, fetchBeltTransitions, swrReadOptions);
}
