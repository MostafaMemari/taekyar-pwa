"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "@/components/ding-toaster";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { BillingMonthSelect } from "@/features/coach/components/billing-month-select";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { StudentPickerSheetBody } from "@/features/coach/components/student-picker-sheet-body";
import { useAddClubStudent } from "@/features/coach/hooks/use-club-mutations";
import { useClubMembers } from "@/features/coach/hooks/use-clubs";
import { useDebouncedSearch } from "@/features/coach/hooks/use-debounced-search";
import { useClubFeeRates } from "@/features/coach/hooks/use-fee";
import { useStudentsFeed } from "@/features/coach/hooks/use-students";
import { clubBillingWindow, feeMonthOfValue } from "@/features/coach/lib/fee-api";
import type { Gender } from "@/features/coach/types";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";

export function AddClubStudentsSheet({
  open,
  onOpenChange,
  clubId,
  clubGender,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clubId: string;
  clubGender?: Gender;
}) {
  const router = useRouter();
  const { search, setSearch, term, reset } = useDebouncedSearch();
  const [selected, setSelected] = useState<string[]>([]);
  const [billingChoice, setBillingChoice] = useState<string | null>(null);
  const [picker, setPicker] = useState(false);
  const lastViewRef = useRef(false);
  if (picker) lastViewRef.current = true;
  const view = open ? picker : lastViewRef.current;

  const { students, hasMore, error, isLoading, isValidating, mutate, setSize } = useStudentsFeed(
    {
      search: term || undefined,
      gender: clubGender,
    },
    { enabled: open },
  );
  const members = useClubMembers(open ? clubId : "");
  const add = useAddClubStudent();
  const { data: rates } = useClubFeeRates(open ? clubId : null);
  const rateWindow = rates ? clubBillingWindow(rates) : null;

  const existing = new Set((members.data ?? []).map((member) => member.studentId));
  const visible = students.filter((student) => !existing.has(student.id));

  useEffect(() => {
    if (open && !isLoading && !isValidating && !error && visible.length === 0 && hasMore) void setSize((current) => current + 1);
  }, [error, hasMore, isLoading, isValidating, open, setSize, visible.length]);

  const close = () => {
    reset();
    setSelected([]);
    add.reset();
    onOpenChange(false);
  };

  const toggle = (studentId: string) => {
    setSelected((current) => (current.includes(studentId) ? current.filter((id) => id !== studentId) : [...current, studentId]));
  };

  const submit = async () => {
    try {
      const billing = feeMonthOfValue(billingChoice) ?? undefined;
      await Promise.all(selected.map((studentId) => add.trigger({ clubId, studentId, billing })));
      toast.success("هنرجو به باشگاه اضافه شد");
      setSelected([]);
      close();
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
    }
  };

  return (
    <SheetFrame
      open={open}
      onOpenChange={(next) => {
        if (next) setPicker(false);
        next ? onOpenChange(true) : close();
      }}
      onBack={view ? () => setPicker(false) : undefined}
      title={view ? "انتخاب ماه و سال" : "افزودن هنرجو به باشگاه"}
      description={view ? "ماه و سال را با کشیدن ستون ها انتخاب کنید" : "هنرجویان ثبت شده را انتخاب کنید تا عضو این باشگاه شوند"}
    >
      {view ? (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
          <BillingMonthSelect
            embedded
            value={billingChoice}
            onValueChange={setBillingChoice}
            minMonth={rateWindow?.min ?? null}
            loading={rates === undefined}
            onDone={() => setPicker(false)}
            onCancel={() => setPicker(false)}
          />
        </div>
      ) : (
        <StudentPickerSheetBody
          entries={visible.map((student) => ({ id: student.id, name: student.fullName }))}
          search={search}
          onSearchChange={setSearch}
          selectedIds={selected}
          onToggle={toggle}
          isLoading={isLoading}
          errorMessage={error ? apiErrorMessage(error) : undefined}
          onRetry={() => void mutate()}
          emptyMessage={
            students.length === 0
              ? term
                ? "هنرجویی با این نام پیدا نشد"
                : "هنوز هنرجویی ثبت نشده است. ابتدا در بخش هنرجویان یک پرونده بسازید"
              : "هنرجوی دیگری برای افزودن نمانده است"
          }
          hasMore={hasMore}
          isLoadingMore={isValidating}
          onLoadMore={() => void setSize((current) => current + 1)}
        >
          <BillingMonthSelect
            value={billingChoice}
            onValueChange={setBillingChoice}
            onOpenRequest={() => setPicker(true)}
            minMonth={rateWindow?.min ?? null}
            loading={rates === undefined}
            hint={rateWindow ? "بدهی عضویت از این ماه حساب می شود" : undefined}
          />

          <AuthFormError message={add.error ? apiErrorMessage(add.error) : ""} />

          <SheetActions secondaryLabel="بستن" onSecondary={close}>
            <Button
              type="button"
              variant="brand"
              className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
              disabled={!selected.length}
              loading={add.isMutating}
              onClick={() => void submit()}
            >
              {add.isMutating ? "در حال افزودن..." : `افزودن ${toPersianDigits(String(selected.length))} هنرجو`}
            </Button>
          </SheetActions>
        </StudentPickerSheetBody>
      )}
    </SheetFrame>
  );
}
