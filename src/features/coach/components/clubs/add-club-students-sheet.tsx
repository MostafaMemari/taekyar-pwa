"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "@/components/ding-toaster";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { BillingMonthSelect } from "@/features/coach/components/billing-month-select";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { StudentPickerSheetBody } from "@/features/coach/components/student-picker-sheet-body";
import { useAddClubStudents } from "@/features/coach/hooks/use-club-mutations";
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
  const [wasOpen, setWasOpen] = useState(open);
  const addedRef = useRef(false);
  const lastViewRef = useRef(false);
  if (open) lastViewRef.current = picker;
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPicker(false);
      if (addedRef.current) {
        addedRef.current = false;
        setSelected([]);
        setBillingChoice(null);
        reset();
      }
    }
  }
  const view = open ? picker : lastViewRef.current;

  // The server leaves out every student who already has a membership in this club, so the picker
  // shows only addable rows and never needs a client-side exclusion pass or a page chain.
  const { students, hasMore, error, isLoading, isValidating, mutate, setSize } = useStudentsFeed(
    {
      search: term || undefined,
      gender: clubGender,
      notInClubId: clubId,
    },
    { enabled: open },
  );
  const add = useAddClubStudents();
  const { data: rates } = useClubFeeRates(open ? clubId : null);
  const rateWindow = rates ? clubBillingWindow(rates) : null;

  const close = () => {
    add.reset();
    onOpenChange(false);
  };

  const toggle = (studentId: string) => {
    setSelected((current) => (current.includes(studentId) ? current.filter((id) => id !== studentId) : [...current, studentId]));
  };

  const submit = async () => {
    try {
      const billing = feeMonthOfValue(billingChoice) ?? undefined;
      await add.trigger({ clubId, studentIds: selected, billing });
      toast.success(selected.length === 1 ? "هنرجو به باشگاه اضافه شد" : "هنرجوها به باشگاه اضافه شدند");
      addedRef.current = true;
      close();
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
    }
  };

  return (
    <SheetFrame
      open={open}
      tall={!view}
      onOpenChange={(next) => {
        if (next) onOpenChange(true);
        else close();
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
        <div className="flex min-h-0 flex-1 animate-in flex-col fade-in slide-in-from-bottom-2 duration-200 ease-out">
          <StudentPickerSheetBody
            entries={students.map((student) => ({ id: student.id, name: student.fullName }))}
            search={search}
            onSearchChange={setSearch}
            selectedIds={selected}
            onToggle={toggle}
            isLoading={isLoading}
            errorMessage={error ? apiErrorMessage(error) : undefined}
            onRetry={() => void mutate()}
            emptyMessage={term ? "هنرجویی با این نام پیدا نشد" : "هنرجویی برای افزودن به این باشگاه نمانده است"}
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
        </div>
      )}
    </SheetFrame>
  );
}
