"use client";

import type { Control } from "react-hook-form";
import { StepOneFields } from "@/components/shared/step-one-fields";
import { Button } from "@/components/ui/button";
import { type StudentSignupFormHandle, StudentSignupStep } from "@/features/auth/components/student-signup-step";
import type { StepOneForm } from "@/features/auth/schemas";

type StudentSignupStepOneProps = {
  form: StudentSignupFormHandle;
  onNext: () => void;
  onBack: () => void;
  checking: boolean;
};

export function StudentSignupStepOne({ form, onNext, onBack, checking }: StudentSignupStepOneProps) {
  return (
    <StudentSignupStep
      current={0}
      title="اطلاعات پایه"
      lead={
        <>
          برای ساخت پروفایل هنرجو، <b className="font-extrabold text-ink-body">همه موارد اجباری</b> است
        </>
      }
    >
      <form
        className="mt-4 flex flex-1 flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          onNext();
        }}
        noValidate
      >
        <StepOneFields
          // RHF control is invariant; the step-one subset is structurally safe.
          control={form.control as unknown as Control<StepOneForm>}
          errors={form.formState.errors}
          withBirthDate
          sampleName="سارا محمدی"
          genderLabel="جنسیت"
        />

        <div className="cta-dock mt-6">
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" className="h-11 flex-1 rounded-(--ui-control-radius)" onClick={onBack}>
              بازگشت
            </Button>
            <Button type="submit" variant="brand" className="h-11 flex-[2] rounded-(--ui-control-radius) text-[12px] font-bold" loading={checking}>
              <span>{checking ? "در حال بررسی..." : "مرحله بعد"}</span>
            </Button>
          </div>
        </div>
      </form>
    </StudentSignupStep>
  );
}
