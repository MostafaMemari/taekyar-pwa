import { mutate } from "swr";
import useSWRMutation from "swr/mutation";
import { removeClassAttendance, saveClassAttendance } from "@/features/coach/lib/attendance-api";
import type { SaveAttendanceInput } from "@/features/coach/types";

const revalidateAttendance = () => mutate((key) => Array.isArray(key) && key[0] === "attendance");

export function useSaveAttendance(classSessionId: string) {
  return useSWRMutation(["attendance", "save", classSessionId] as const, async (_key: unknown, { arg }: { arg: SaveAttendanceInput }) => {
    const result = await saveClassAttendance(classSessionId, arg);
    await revalidateAttendance();
    return result;
  });
}

export function useRemoveAttendance() {
  return useSWRMutation(
    ["attendance", "remove"] as const,
    async (_key: unknown, { arg }: { arg: { classSessionId: string; studentId: string; sessionDate: string } }) => {
      await removeClassAttendance(arg.classSessionId, arg.studentId, arg.sessionDate);
      await revalidateAttendance();
    },
  );
}
