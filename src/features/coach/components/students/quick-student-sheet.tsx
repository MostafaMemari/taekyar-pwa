"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Landmark } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "@/components/ding-toaster";
import { AuthField } from "@/components/shared/auth-field";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { AuthSelect } from "@/components/shared/auth-select";
import { BeltPicker } from "@/components/shared/belt-picker";
import { DatePicker } from "@/components/shared/date-picker";
import { SheetActions } from "@/components/shared/sheet-actions";
import { SheetScrollBody } from "@/components/shared/sheet-scroll-body";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { useAddClubStudents } from "@/features/coach/hooks/use-club-mutations";
import { useClubs } from "@/features/coach/hooks/use-clubs";
import { useAddStudentsToSession } from "@/features/coach/hooks/use-session-mutations";
import { useSessions } from "@/features/coach/hooks/use-sessions";
import { useCreateStudent } from "@/features/coach/hooks/use-student-mutations";
import { weekDayLabels } from "@/features/coach/lib/coach-data";
import {
  emptyQuickStudentForm,
  type QuickStudentFormValues,
  quickStudentFormSchema,
  quickStudentFormToInput,
} from "@/features/coach/lib/student-form-model";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { digitsOnly, toPersianDigits } from "@/lib/digits";
import { STUDENT_BELT_GROUPS } from "@/lib/student-belts";
import { useSheetView } from "@/lib/use-sheet-view";

type PickerView = "birth" | "belt" | null;

const QUICK_BELT_GROUPS = STUDENT_BELT_GROUPS.map((group) =>
  group.value === "dan" ? { ...group, options: group.options.filter((option) => /^dan-[1-5]$/.test(option.value)) } : group,
);

export function QuickStudentSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const create = useCreateStudent();
  const joinClub = useAddClubStudents();
  const joinSession = useAddStudentsToSession();
  const { view, setView: setPicker } = useSheetView<PickerView>(open, null);

  const {
    control,
    getValues,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<QuickStudentFormValues>({
    resolver: zodResolver(quickStudentFormSchema),
    defaultValues: emptyQuickStudentForm,
  });

  const filled = useRef(false);
  useEffect(() => {
    if (!open) {
      filled.current = false;
      return;
    }
    if (filled.current) return;
    filled.current = true;
    reset(emptyQuickStudentForm);
  }, [open, reset]);

  const clubId = useWatch({ control, name: "clubId" });
  const { data: clubsData } = useClubs(open);
  const { data: sessionsData } = useSessions(undefined, open);
  const clubs = (clubsData?.clubs ?? []).filter((club) => club.isActive);
  const sessions = (sessionsData?.sessions ?? []).filter((session) => session.isActive && session.clubId === clubId);

  const submit = handleSubmit(async (values) => {
    try {
      const studentId = await create.trigger(quickStudentFormToInput(values));
      toast.success("هنرجو ثبت شد");

      if (values.clubId) {
        try {
          if (values.sessionId) {
            await joinSession.trigger({ sessionId: values.sessionId, studentIds: [studentId] });
          } else {
            await joinClub.trigger({ clubId: values.clubId, studentIds: [studentId] });
          }
        } catch (enrollError) {
          toast.error(apiErrorMessage(enrollError));
        }
      }

      onOpenChange(false);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
    }
  });

  const title = view === "birth" ? "انتخاب تاریخ تولد" : view === "belt" ? "انتخاب تاریخ دریافت کمربند" : "ثبت سریع هنرجو";
  const description = view ? "روز، ماه و سال را با کشیدن ستون ها انتخاب کنید" : "اطلاعات پایه هنرجو را وارد کنید";

  return (
    <SheetFrame
      open={open}
      onOpenChange={onOpenChange}
      onBack={view ? () => setPicker(null) : undefined}
      title={title}
      description={description}
      onSubmit={view ? undefined : submit}
    >
      {view ? (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
          <DatePicker
            embedded
            title={view === "birth" ? "تاریخ تولد" : "تاریخ دریافت کمربند"}
            value={getValues(view === "birth" ? "birthDate" : "beltDate")}
            onChange={(value) => setValue(view === "birth" ? "birthDate" : "beltDate", value, { shouldValidate: true })}
            defaultValue={view === "birth" ? "1388/01/01" : "1404/06/10"}
            fromYear={view === "birth" ? 1345 : 1390}
            toYear={1405}
            onDone={() => setPicker(null)}
            onCancel={() => setPicker(null)}
          />
        </div>
      ) : (
        <div className="contents animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
          <SheetScrollBody>
            <div className="grid grid-cols-[1.25fr_1fr] gap-3">
              <AuthField label="نام و نام خانوادگی" htmlFor="quickFullName" required error={errors.fullName?.message}>
                <Controller
                  control={control}
                  name="fullName"
                  render={({ field }) => (
                    <Input
                      id="quickFullName"
                      name={field.name}
                      autoComplete="name"
                      placeholder="مثلا سامان رستمی"
                      value={field.value}
                      onChange={(event) => field.onChange(event.target.value)}
                      onBlur={field.onBlur}
                      ref={field.ref}
                      className="h-12 rounded-(--ui-control-radius) px-3 text-sm"
                    />
                  )}
                />
              </AuthField>

              <AuthField label="کد ملی" htmlFor="quickNationalCode" required error={errors.nationalCode?.message}>
                <Controller
                  control={control}
                  name="nationalCode"
                  render={({ field }) => (
                    <Input
                      id="quickNationalCode"
                      name={field.name}
                      dir="ltr"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={10}
                      placeholder={toPersianDigits("0012345678")}
                      value={toPersianDigits(field.value)}
                      onChange={(event) => field.onChange(digitsOnly(event.target.value, 10))}
                      onBlur={field.onBlur}
                      ref={field.ref}
                      className="h-12 rounded-(--ui-control-radius) px-3 text-center text-sm font-bold"
                    />
                  )}
                />
              </AuthField>
            </div>

            <AuthField label="تاریخ تولد" htmlFor="quickBirthDate" required error={errors.birthDate?.message}>
              <Controller
                control={control}
                name="birthDate"
                render={({ field }) => (
                  <DatePicker
                    id="quickBirthDate"
                    title="تاریخ تولد"
                    value={field.value}
                    onChange={field.onChange}
                    defaultValue="1388/01/01"
                    fromYear={1345}
                    toYear={1405}
                    onOpenRequest={() => setPicker("birth")}
                  />
                )}
              />
            </AuthField>

            <Controller
              control={control}
              name="belt"
              render={({ field }) => (
                <BeltPicker
                  compact
                  label="کمربند فعلی"
                  value={field.value || null}
                  groups={QUICK_BELT_GROUPS}
                  onChange={(value) => field.onChange(value ?? "")}
                  error={errors.belt?.message}
                />
              )}
            />

            <AuthField label="تاریخ دریافت کمربند فعلی" htmlFor="quickBeltDate" required error={errors.beltDate?.message}>
              <Controller
                control={control}
                name="beltDate"
                render={({ field }) => (
                  <DatePicker
                    id="quickBeltDate"
                    title="تاریخ دریافت کمربند"
                    value={field.value}
                    onChange={field.onChange}
                    defaultValue="1404/06/10"
                    fromYear={1390}
                    toYear={1405}
                    onOpenRequest={() => setPicker("belt")}
                  />
                )}
              />
            </AuthField>

            <div className="grid grid-cols-2 gap-3">
              <AuthField label="باشگاه" htmlFor="quickClub" optional>
                <Controller
                  control={control}
                  name="clubId"
                  render={({ field }) => (
                    <AuthSelect
                      id="quickClub"
                      placeholder="انتخاب باشگاه"
                      value={field.value || null}
                      onValueChange={(value) => {
                        field.onChange(value ?? "");
                        setValue("sessionId", "");
                      }}
                      options={clubs.map((club) => ({ value: club.id, label: club.name }))}
                      icon={Landmark}
                    />
                  )}
                />
              </AuthField>

              <AuthField label="کلاس" htmlFor="quickSession" optional>
                <Controller
                  control={control}
                  name="sessionId"
                  render={({ field }) => (
                    <AuthSelect
                      id="quickSession"
                      placeholder={clubId ? (sessions.length > 0 ? "انتخاب کلاس" : "کلاسی نیست") : "ابتدا باشگاه"}
                      disabled={!clubId || sessions.length === 0}
                      value={field.value || null}
                      onValueChange={(value) => field.onChange(value ?? "")}
                      options={sessions.map((session) => ({
                        value: session.id,
                        label: session.name,
                        description: `${weekDayLabels(session.weekDays).join(" · ")} · ${toPersianDigits(session.startTime)} تا ${toPersianDigits(session.endTime)}`,
                      }))}
                      icon={CalendarDays}
                    />
                  )}
                />
              </AuthField>
            </div>

            <AuthFormError message={create.error ? apiErrorMessage(create.error) : ""} />
          </SheetScrollBody>

          <SheetActions className="mt-3" onSecondary={() => onOpenChange(false)} secondaryDisabled={isSubmitting}>
            <Button
              type="submit"
              variant="brand"
              className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
              loading={isSubmitting}
            >
              {isSubmitting ? "در حال ثبت..." : "ثبت هنرجو"}
            </Button>
          </SheetActions>
        </div>
      )}
    </SheetFrame>
  );
}
