import useSWRMutation from "swr/mutation";
import { cancelFeePayment, recordFeePayment, refundFeePayment, saveClubFee, setFeeSettlement } from "@/features/coach/lib/fee-api";
import type { FeeMonth, RecordFeePaymentInput } from "@/features/coach/types";
import { revalidateResource } from "@/lib/api/swr";

const revalidateFees = () => revalidateResource("fee");
const revalidateStudents = () => revalidateResource("student");

export function useSaveClubFee() {
  return useSWRMutation(
    ["fee", "save"] as const,
    async (_key: unknown, { arg }: { arg: { clubId: string; monthlyAmount: number; effective?: FeeMonth } }) => {
      await saveClubFee(arg.clubId, arg.monthlyAmount, arg.effective);
      await revalidateFees();
      await revalidateStudents();
    },
  );
}

export function useRecordFeePayment() {
  return useSWRMutation(["fee", "record"] as const, async (_key: unknown, { arg }: { arg: RecordFeePaymentInput & { clubId: string } }) => {
    await recordFeePayment(arg.clubId, arg);
    await revalidateFees();
    await revalidateStudents();
  });
}

export function useSetFeeSettlement(clubId: string) {
  return useSWRMutation(
    ["fee", "settle"] as const,
    async (_key: unknown, { arg }: { arg: { studentId: string; month: FeeMonth; settled: boolean } }) => {
      await setFeeSettlement(clubId, arg.studentId, arg.month, arg.settled);
      await revalidateFees();
      await revalidateStudents();
    },
  );
}

export function useCancelFeePayment(clubId: string) {
  return useSWRMutation(["fee", "cancel"] as const, async (_key: unknown, { arg }: { arg: { paymentId: string; reason?: string } }) => {
    await cancelFeePayment(clubId, arg.paymentId, arg.reason);
    await revalidateFees();
    await revalidateStudents();
  });
}

export function useRefundFeePayment(clubId: string) {
  return useSWRMutation(["fee", "refund"] as const, async (_key: unknown, { arg }: { arg: { paymentId: string; reason?: string } }) => {
    await refundFeePayment(clubId, arg.paymentId, arg.reason);
    await revalidateFees();
    await revalidateStudents();
  });
}
