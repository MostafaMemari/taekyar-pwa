"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "@/components/ding-toaster";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { SheetActions } from "@/components/shared/sheet-actions";
import { SheetScrollBody } from "@/components/shared/sheet-scroll-body";
import { TimePicker } from "@/components/shared/time-picker";
import { Button } from "@/components/ui/button";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { useSaveSession } from "@/features/coach/hooks/use-session-mutations";
import { useSession } from "@/features/coach/hooks/use-sessions";
import { emptySessionForm, type SessionFormValues, sessionFormSchema, sessionToForm } from "@/features/coach/lib/session-form-model";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { SessionInfoFields } from "./session-info-fields";
import { SessionScheduleFields } from "./session-schedule-fields";

type TimeField = "startTime" | "endTime";

export function SessionSaveSheet({
  open,
  onOpenChange,
  sessionId,
  clubId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sessionId?: string;
  clubId?: string;
}) {
  const router = useRouter();
  const { data: session } = useSession(sessionId);
  const save = useSaveSession(sessionId);
  const [picker, setPicker] = useState<TimeField | null>(null);
  const lastViewRef = useRef<TimeField | null>(null);
  if (open) lastViewRef.current = picker;

  const {
    control,
    reset,
    setValue,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SessionFormValues>({
    resolver: zodResolver(sessionFormSchema),
    defaultValues: emptySessionForm,
  });

  const filled = useRef(false);

  useEffect(() => {
    if (!open) {
      filled.current = false;
      setPicker(null);
      return;
    }
    if (filled.current || (sessionId !== undefined && !session)) return;

    filled.current = true;
    reset(session ? sessionToForm(session) : { ...emptySessionForm, ...(clubId ? { clubId } : {}) });
  }, [open, session, sessionId, clubId, reset]);

  const submit = handleSubmit(async (values) => {
    try {
      await save.trigger(values);
      toast.success(sessionId ? "کلاس ذخیره شد" : "کلاس ثبت شد");
      onOpenChange(false);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
      else toast.error(apiErrorMessage(requestError));
    }
  });

  const view = open ? picker : lastViewRef.current;

  return (
    <SheetFrame
      open={open}
      onSubmit={submit}
      onOpenChange={onOpenChange}
      onBack={view ? () => setPicker(null) : undefined}
      title={view ? (view === "startTime" ? "انتخاب ساعت شروع" : "انتخاب ساعت پایان") : sessionId ? "ویرایش کلاس" : "ثبت کلاس جدید"}
      description={view ? "ساعت برگزاری کلاس را انتخاب کنید" : "نام، باشگاه، روزها و ساعت برگزاری را وارد کنید"}
    >
      {view ? (
        <div key={view} className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
          <TimePicker
            embedded
            title={view === "startTime" ? "ساعت شروع" : "ساعت پایان"}
            value={watch(view)}
            onChange={(value) => setValue(view, value, { shouldValidate: true })}
            onDone={() => setPicker(null)}
            onCancel={() => setPicker(null)}
          />
        </div>
      ) : (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
          <SheetScrollBody className="gap-4">
            <SessionInfoFields
              control={control}
              clubLocked={sessionId !== undefined}
              initialClubId={clubId}
              nameError={errors.name?.message}
              clubIdError={errors.clubId?.message}
            />
            <SessionScheduleFields
              control={control}
              weekDaysError={errors.weekDays?.message}
              onPickTime={setPicker}
              startTimeError={errors.startTime?.message}
              endTimeError={errors.endTime?.message}
            />
            <AuthFormError message={save.error ? apiErrorMessage(save.error) : ""} />
          </SheetScrollBody>

          <SheetActions className="mt-3" onSecondary={() => onOpenChange(false)} secondaryDisabled={isSubmitting}>
            <Button
              type="submit"
              variant="brand"
              className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
              loading={isSubmitting}
            >
              {isSubmitting
                ? sessionId !== undefined
                  ? "در حال ذخیره..."
                  : "در حال ایجاد..."
                : sessionId !== undefined
                  ? "ذخیره تغییرات"
                  : "ایجاد کلاس"}
            </Button>
          </SheetActions>
        </div>
      )}
    </SheetFrame>
  );
}
