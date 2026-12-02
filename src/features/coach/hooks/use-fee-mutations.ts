import useSWRMutation from "swr/mutation";
import {
  cancelFeePayment,
  type FeeMonth,
  type RecordFeePaymentInput,
  recordFeePayment,
  refundFeePayment,
  saveClubFee,
  setFeeSettlement,
} from "@/features/coach/lib/fee-api";
import { revalidateResource } from "@/lib/api/swr";

// Fee writes change the debtor math and each student's fee chip on the students list, so both branches revalidate.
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

// The coach's settlement decision is a status write, so the same fee and student branches refresh.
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
