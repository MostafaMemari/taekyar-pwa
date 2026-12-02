"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "@/components/ding-toaster";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { BillingMonthSelect } from "@/features/coach/components/billing-month-select";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { ErrorState } from "@/features/coach/components/error-state";
import { LoadMoreSentinel } from "@/features/coach/components/load-more-sentinel";
import { StudentPickerRow } from "@/features/coach/components/student-picker-row";
import { useAddStudentsToSession } from "@/features/coach/hooks/use-session-mutations";
import { useStudentsFeed } from "@/features/coach/hooks/use-students";
import type { Gender } from "@/features/coach/lib/coach-data";
import { currentFeeMonth, feeMonthOfValue } from "@/features/coach/lib/fee-api";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";

const SEARCH_DEBOUNCE_MS = 500;

export function AddClassStudentsSheet({
  open,
  onOpenChange,
  sessionId,
  clubId,
  clubGender,
  existingStudentIds,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sessionId: string;
  clubId: string;
  clubGender?: Gender;
  existingStudentIds: string[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  // One month for the whole batch; only students who are not club members yet receive it.
  const [billingChoice, setBillingChoice] = useState<string | null>(null);
  // The month wheels swap this sheet's view instead of stacking a second sheet on top of it.
  const [picker, setPicker] = useState(false);
  const lastViewRef = useRef(false);
  if (picker) lastViewRef.current = true;
  const view = open ? picker : lastViewRef.current;

  // The API does the search; typing waits for a pause so the list does not refetch per character.
  useEffect(() => {
    const timer = setTimeout(() => setTerm(search.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const { students, hasMore, error, isLoading, isValidating, mutate, setSize } = useStudentsFeed({
    search: term || undefined,
    gender: clubGender,
  });
  const save = useAddStudentsToSession();

  const existing = new Set(existingStudentIds);
  const visible = students.filter((student) => !existing.has(student.id));

  // A full page of already-member students renders nothing; pull the next page instead of showing a dead end.
  useEffect(() => {
    if (open && !isLoading && !isValidating && !error && visible.length === 0 && hasMore) void setSize((current) => current + 1);
  }, [error, hasMore, isLoading, isValidating, open, setSize, visible.length]);

  // Closing keeps the picks, so reopening continues the same selection; a successful submit clears them.
  const close = () => {
    setSearch("");
    setTerm("");
    save.reset();
    onOpenChange(false);
  };

  const toggle = (studentId: string) => {
    setSelected((current) => (current.includes(studentId) ? current.filter((id) => id !== studentId) : [...current, studentId]));
  };

  const submit = async () => {
    try {
      await save.trigger({
        sessionId,
        clubId,
        studentIds: selected,
        billing: feeMonthOfValue(billingChoice) ?? currentFeeMonth(),
      });
      toast.success("هنرجو به کلاس اضافه شد");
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
      title={view ? "انتخاب ماه و سال" : "افزودن هنرجو به کلاس"}
      description={
        view ? "ماه و سال را با کشیدن ستون ها انتخاب کنید" : "هنرجویان ثبت شده را انتخاب کنید تا هم عضو باشگاه و هم عضو این کلاس شوند"
      }
    >
      {view ? (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
          <BillingMonthSelect
            embedded
            value={billingChoice}
            onValueChange={setBillingChoice}
            onDone={() => setPicker(false)}
            onCancel={() => setPicker(false)}
          />
        </div>
      ) : (
        <div className="mt-3 flex flex-col gap-3">
          {students.length > 0 || term ? (
            <div className="relative">
              <Search
                className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-subtle"
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="جستجوی نام یا کد ملی"
                aria-label="جستجوی نام یا کد ملی"
                className="h-11 rounded-xl ps-10"
              />
            </div>
          ) : null}

          <div className="h-[50vh] overflow-y-auto no-scrollbar">
            {isLoading ? (
              <div className="flex flex-col gap-2">
                {[0, 1, 2].map((row) => (
                  <Skeleton key={row} className="h-14 w-full rounded-xl" />
                ))}
              </div>
            ) : error ? (
              <ErrorState title="خواندن هنرجویان انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />
            ) : students.length === 0 ? (
              <p className="rounded-xl bg-muted/60 p-4 text-center text-[12px] font-semibold leading-5 text-ink-subtle">
                {term
                  ? "هنرجویی با این نام پیدا نشد"
                  : "هنوز هنرجویی ثبت نشده است. ابتدا در بخش هنرجویان یک پرونده بسازید، بعد او را به این کلاس اضافه کنید"}
              </p>
            ) : visible.length === 0 ? (
              <p className="rounded-xl bg-muted/60 p-4 text-center text-[12px] font-semibold leading-5 text-ink-subtle">
                هنرجوی دیگری برای افزودن نمانده است
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {visible.map((student) => (
                  <StudentPickerRow
                    key={student.id}
                    name={student.fullName}
                    selected={selected.includes(student.id)}
                    onToggle={() => toggle(student.id)}
                  />
                ))}

                {isValidating && hasMore ? <Skeleton className="h-14 w-full rounded-xl" /> : null}
                <LoadMoreSentinel
                  disabled={!hasMore || isValidating || Boolean(error)}
                  onLoadMore={() => void setSize((current) => current + 1)}
                />
              </div>
            )}
          </div>

          <BillingMonthSelect
            value={billingChoice}
            onValueChange={setBillingChoice}
            onOpenRequest={() => setPicker(true)}
            hint="برای هنرجوهایی که هنوز عضو این باشگاه نیستند، بدهی از این ماه حساب می شود"
          />

          <AuthFormError message={save.error ? apiErrorMessage(save.error) : ""} />

          <SheetActions secondaryLabel="بستن" onSecondary={close}>
            <Button
              type="button"
              variant="brand"
              className="h-11 flex-[2] rounded-xl text-[12px] font-bold"
              disabled={!selected.length || save.isMutating}
              onClick={() => void submit()}
            >
              {save.isMutating ? "در حال افزودن..." : `افزودن ${toPersianDigits(String(selected.length))} هنرجو`}
            </Button>
          </SheetActions>
        </div>
      )}
    </SheetFrame>
  );
}
