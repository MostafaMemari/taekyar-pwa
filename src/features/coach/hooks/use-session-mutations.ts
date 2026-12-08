import { mutate } from "swr";
import useSWRMutation from "swr/mutation";
import { addStudentToClub } from "@/features/coach/lib/club-api";
import {
  addStudentsToSession,
  changeSessionStatus,
  createSession,
  deleteSession,
  removeStudentFromSession,
  updateSession,
} from "@/features/coach/lib/session-api";
import type { ClassSessionRecord, CreateClassSessionInput } from "@/features/coach/types";
import { ApiError } from "@/lib/api/client";
import { revalidateResource } from "@/lib/api/swr";

const revalidateSessions = () => mutate((key) => Array.isArray(key) && key[0] === "session");

export function useSaveSession(sessionId?: string) {
  return useSWRMutation(
    sessionId ? (["session", "update", sessionId] as const) : (["session", "create"] as const),
    async (_key: unknown, { arg }: { arg: CreateClassSessionInput }) => {
      const session = sessionId
        ? await updateSession(sessionId, { name: arg.name, weekDays: arg.weekDays, startTime: arg.startTime, endTime: arg.endTime })
        : await createSession(arg);

      await revalidateSessions();
      return session;
    },
  );
}

export function useChangeSessionStatus(sessionId: string) {
  return useSWRMutation(["session", "status", sessionId] as const, async (_key: unknown, { arg }: { arg: boolean }) => {
    const session = await changeSessionStatus(sessionId, arg);
    await revalidateSessions();
    return session;
  });
}

export function useAddStudentsToSession() {
  return useSWRMutation(
    ["session", "students", "add"] as const,
    async (_key: unknown, { arg }: { arg: { sessionId: string; clubId: string; studentIds: string[] } }) => {
      for (const studentId of arg.studentIds) {
        try {
          await addStudentToClub(arg.clubId, studentId);
        } catch (error) {
          if (!(error instanceof ApiError && error.status === 409)) throw error;
        }
      }

      await addStudentsToSession(arg.sessionId, arg.studentIds);
      await revalidateResource("session");
      await mutate((key) => Array.isArray(key) && key[0] === "attendance");
      await mutate((key) => Array.isArray(key) && key[0] === "club");
      await revalidateResource("fee");
      await revalidateResource("student");
    },
  );
}

export function useRemoveSessionStudent(sessionId: string) {
  return useSWRMutation(["session", "students", "remove", sessionId] as const, async (_key: unknown, { arg }: { arg: string }) => {
    await removeStudentFromSession(sessionId, arg);
    await revalidateResource("session");
    await mutate((key) => Array.isArray(key) && key[0] === "attendance");
  });
}

export function useDeleteSession() {
  return useSWRMutation(["session", "delete"] as const, async (_key: unknown, { arg }: { arg: string }) => {
    await deleteSession(arg);

    await mutate((key) => Array.isArray(key) && (key[0] === "session" || key[0] === "attendance") && key.includes(arg), undefined, {
      revalidate: false,
    });
    await mutate(
      (key) => Array.isArray(key) && key[0] === "session" && key[1] === "list",
      (current: { sessions: ClassSessionRecord[] } | undefined) =>
        current ? { ...current, sessions: current.sessions.filter((session) => session.id !== arg) } : current,
      { revalidate: true },
    );
  });
}
