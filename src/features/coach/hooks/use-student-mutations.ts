import { mutate } from "swr";
import useSWRMutation from "swr/mutation";
import {
  addStudentMetrics,
  assignStudentBelt,
  createStudent,
  deleteStudent,
  removeStudentInsurance,
  renewStudentInsurance,
  renewStudentMembershipYear,
  updateStudent,
  uploadStudentImage,
} from "@/features/coach/lib/student-api";
import type { AssignBeltInput, CreateStudentInput, UpdateStudentInput } from "@/features/coach/types";
import { revalidateResource } from "@/lib/api/swr";

const revalidateStudents = () => revalidateResource("student");

export function useCreateStudent() {
  return useSWRMutation(["student", "create"] as const, async (_key: unknown, { arg }: { arg: CreateStudentInput }) => {
    const studentId = await createStudent(arg);
    await revalidateStudents();
    return studentId;
  });
}

export function useUpdateStudent() {
  return useSWRMutation(
    ["student", "update"] as const,
    async (_key: unknown, { arg }: { arg: { id: string; input: UpdateStudentInput } }) => {
      await updateStudent(arg.id, arg.input);
      await revalidateStudents();
    },
  );
}

export function useRenewStudentMembershipYear() {
  return useSWRMutation(["student", "membership-year"] as const, async (_key: unknown, { arg }: { arg: string }) => {
    await renewStudentMembershipYear(arg);
    await revalidateStudents();
  });
}

export function useRenewStudentInsurance() {
  return useSWRMutation(
    ["student", "insurance-renew"] as const,
    async (_key: unknown, { arg }: { arg: { id: string; sportsInsuranceDate: string } }) => {
      await renewStudentInsurance(arg.id, arg.sportsInsuranceDate);
      await revalidateStudents();
    },
  );
}

export function useRemoveStudentInsurance() {
  return useSWRMutation(["student", "insurance-remove"] as const, async (_key: unknown, { arg }: { arg: string }) => {
    await removeStudentInsurance(arg);
    await revalidateStudents();
  });
}

export function useAddStudentMetrics() {
  return useSWRMutation(
    ["student", "metrics-add"] as const,
    async (_key: unknown, { arg }: { arg: { id: string; height: number; weight: number } }) => {
      await addStudentMetrics(arg.id, arg.height, arg.weight);
      await revalidateStudents();
    },
  );
}

export function useAssignStudentBelt() {
  return useSWRMutation(["student", "belt"] as const, async (_key: unknown, { arg }: { arg: { id: string } & AssignBeltInput }) => {
    await assignStudentBelt(arg.id, arg);
    await revalidateStudents();
  });
}

export function useDeleteStudent() {
  return useSWRMutation(["student", "delete"] as const, async (_key: unknown, { arg }: { arg: string }) => {
    await deleteStudent(arg);

    await mutate((key) => Array.isArray(key) && key.includes(arg), undefined, { revalidate: false });
    await revalidateStudents();
  });
}

export function useUploadStudentImage(id: string) {
  return useSWRMutation(["student", "image", id] as const, async (_key: unknown, { arg }: { arg: File }) => {
    await uploadStudentImage(id, arg);
    await revalidateStudents();
  });
}
