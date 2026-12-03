"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "@/components/ding-toaster";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { BillingMonthSelect } from "@/features/coach/components/billing-month-select";
import { FormDock } from "@/features/coach/components/form-dock";
import { useAddClubStudent } from "@/features/coach/hooks/use-club-mutations";
import { useClubFeeRates } from "@/features/coach/hooks/use-fee";
import { useAddStudentsToSession } from "@/features/coach/hooks/use-session-mutations";
import { useCreateStudent, useUpdateStudent } from "@/features/coach/hooks/use-student-mutations";
import { clubBillingWindow, feeMonthOfValue } from "@/features/coach/lib/fee-api";
import type { StudentDetailRecord } from "@/features/coach/lib/student-api";
import {
  emptyStudentForm,
  type StudentFormValues,
  studentDetailToForm,
  studentEditFormSchema,
  studentFormSchema,
  studentFormToInput,
  studentFormToUpdateInput,
} from "@/features/coach/lib/student-form-model";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { StudentEnrollFields } from "./student-enroll-fields";
import { StudentMembershipField } from "./student-membership-field";
import { StudentPersonalFields } from "./student-personal-fields";
import { StudentPhotoFields } from "./student-photo-fields";
import { StudentSportsFields } from "./student-sports-fields";

export function StudentForm({
  mode,
  student,
  photo,
}: {
  mode: "create" | "edit";
  student?: StudentDetailRecord;
  photo?: { imageSrc?: string | null; pending?: boolean; error?: string; onSelectFile?: (file: File) => void };
}) {
  const router = useRouter();
  const create = useCreateStudent();
  const update = useUpdateStudent();
  const joinClub = useAddClubStudent();
  const joinSession = useAddStudentsToSession();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(mode === "edit" ? studentEditFormSchema : studentFormSchema),
    defaultValues: student ? studentDetailToForm(student) : emptyStudentForm,
  });

  // The billing month belongs to a direct club membership; enrolling in a class leaves it to the backend.
  const [billingChoice, setBillingChoice] = useState<string | null>(null);
  const enrollClubId = useWatch({ control, name: "clubId" });
  const enrollSessionId = useWatch({ control, name: "sessionId" });
  const { data: rates } = useClubFeeRates(enrollClubId && !enrollSessionId ? enrollClubId : null);
  const rateWindow = rates ? clubBillingWindow(rates) : null;

  const submit = handleSubmit(async (values) => {
    try {
      if (mode === "edit" && student) {
        await update.trigger({ id: student.id, input: studentFormToUpdateInput(values) });
        toast.success("اطلاعات هنرجو به روز شد");
        router.push(`/coach/students/${student.id}`);
        return;
      }

      const studentId = await create.trigger(studentFormToInput(values));
      toast.success("هنرجو ثبت شد");

      // The student already exists, so an enrollment failure only toasts; blocking here would
      // invite a resubmit that the backend rejects as a duplicate national code.
      if (values.clubId) {
        const billing = values.sessionId ? undefined : (feeMonthOfValue(billingChoice) ?? undefined);
        try {
          if (values.sessionId) {
            await joinSession.trigger({ sessionId: values.sessionId, clubId: values.clubId, studentIds: [studentId] });
          } else {
            await joinClub.trigger({ clubId: values.clubId, studentId, billing });
          }
        } catch (enrollError) {
          toast.error(apiErrorMessage(enrollError));
        }
      }

      router.push("/coach/students");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
    }
  });

  const failure = mode === "edit" ? update.error : create.error;

  return (
    <form className="mt-4 flex flex-col gap-4" onSubmit={submit} noValidate>
      {mode === "create" ? (
        <>
          <StudentPhotoFields control={control} mode={mode} photo={photo} />
          <StudentPersonalFields control={control} errors={errors} />
          <StudentSportsFields control={control} errors={errors} mode={mode} />
          <StudentMembershipField control={control} errors={errors} />
          <StudentEnrollFields control={control} setValue={setValue} />
          {enrollClubId && !enrollSessionId ? (
            <BillingMonthSelect
              value={billingChoice}
              onValueChange={setBillingChoice}
              minMonth={rateWindow?.min ?? null}
              loading={rates === undefined}
              hint={rateWindow ? "بدون انتخاب، بدهی از ماه جاری محاسبه می شود" : undefined}
            />
          ) : null}
        </>
      ) : (
        <>
          <StudentPhotoFields control={control} mode={mode} photo={photo} />
          <StudentPersonalFields control={control} errors={errors} locked />
        </>
      )}

      <AuthFormError message={failure ? apiErrorMessage(failure) : ""} />

      <FormDock
        cancelHref={student ? `/coach/students/${student.id}` : "/coach/students"}
        submitLabel={mode === "edit" ? "ذخیره تغییرات" : "ثبت هنرجو"}
        pending={isSubmitting}
      />
    </form>
  );
}
