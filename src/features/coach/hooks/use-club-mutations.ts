import { mutate } from "swr";
import useSWRMutation from "swr/mutation";
import {
  addStudentToClub,
  type ClubInput,
  type ClubRecord,
  changeClubMemberStatus,
  changeClubStatus,
  createClub,
  deleteClub,
  removeStudentFromClub,
  setClubBillingStart,
  updateClub,
} from "@/features/coach/lib/club-api";
import type { FeeMonth } from "@/features/coach/lib/fee-api";
import { revalidateResource } from "@/lib/api/swr";

// Any club write can change the list, a detail record and the member counts, so the whole club branch is revalidated.
const revalidateClubs = () => mutate((key) => Array.isArray(key) && key[0] === "club");

export function useAddClubStudent() {
  return useSWRMutation(
    ["club", "members", "add"] as const,
    async (_key: unknown, { arg }: { arg: { clubId: string; studentId: string; billing?: FeeMonth } }) => {
      await addStudentToClub(arg.clubId, arg.studentId, arg.billing);
      await revalidateResource("club");
      // A new member changes the debtor math of that club right away, and the student's fee chip.
      await revalidateResource("fee");
      await revalidateResource("student");
    },
  );
}

// Arg-carried club id, so one hook instance serves every membership row of a screen.
export function useSetClubMemberStatus() {
  return useSWRMutation(
    ["club", "members", "status-set"] as const,
    async (_key: unknown, { arg }: { arg: { clubId: string; studentId: string; isActive: boolean; billing?: FeeMonth } }) => {
      await changeClubMemberStatus(arg.clubId, arg.studentId, arg.isActive, arg.billing);
      await revalidateResource("club");
      // Reactivation opens a new billing window: the debtor math moves and so does the fee chip.
      await revalidateResource("fee");
      await revalidateResource("student");
    },
  );
}

export function useRemoveClubStudent() {
  return useSWRMutation(
    ["club", "members", "remove"] as const,
    async (_key: unknown, { arg }: { arg: { clubId: string; studentId: string } }) => {
      await removeStudentFromClub(arg.clubId, arg.studentId);
      await revalidateResource("club");
      // The membership cleanup also removes the student from this club's classes.
      await revalidateResource("session");
    },
  );
}

export function useSaveClub(clubId?: string) {
  return useSWRMutation(
    clubId ? (["club", "update", clubId] as const) : (["club", "create"] as const),
    async (_key: unknown, { arg }: { arg: ClubInput }) => {
      const club = clubId ? await updateClub(clubId, arg) : await createClub(arg);
      await revalidateClubs();
      return club;
    },
  );
}

export function useChangeClubMemberStatus(clubId: string) {
  return useSWRMutation(
    ["club", "members", "status", clubId] as const,
    async (_key: unknown, { arg }: { arg: { studentId: string; isActive: boolean } }) => {
      await changeClubMemberStatus(clubId, arg.studentId, arg.isActive);
      await revalidateResource("club");
    },
  );
}

export function useChangeClubStatus() {
  return useSWRMutation(["club", "status"] as const, async (_key: unknown, { arg }: { arg: { id: string; isActive: boolean } }) => {
    await changeClubStatus(arg.id, arg.isActive);
    await revalidateResource("club");
  });
}

export function useSetClubBillingStart() {
  return useSWRMutation(
    ["club", "members", "billing-start"] as const,
    async (_key: unknown, { arg }: { arg: { clubId: string; studentId: string; billing: FeeMonth } }) => {
      await setClubBillingStart(arg.clubId, arg.studentId, arg.billing);
      // Periods before the new start are dropped and later ones re-priced, so all fee views move.
      await revalidateResource("fee");
      await revalidateResource("student");
      // The membership card's «شروع محاسبه» line reads the club-by-student key, not the student branch.
      await revalidateResource("club");
    },
  );
}

export function useDeleteClub() {
  return useSWRMutation(["club", "delete"] as const, async (_key: unknown, { arg }: { arg: string }) => {
    await deleteClub(arg);

    // The club's sessions, attendance and fee history are gone with it. Clear those caches wholesale,
    // cut the club from the cached list (so no per-id count fetch 404s on the next screen), and refresh
    // the students whose fee status rode on this club.
    await mutate((key) => Array.isArray(key) && (key[0] === "session" || key[0] === "attendance"), undefined, {
      revalidate: false,
    });
    await mutate((key) => Array.isArray(key) && key[0] === "club" && key.includes(arg), undefined, { revalidate: false });
    await mutate(
      (key) => Array.isArray(key) && key[0] === "club" && key[1] === "list",
      (current: { clubs: ClubRecord[] } | undefined) =>
        current ? { ...current, clubs: current.clubs.filter((club) => club.id !== arg) } : current,
      { revalidate: true },
    );
    await revalidateResource("student");
  });
}
