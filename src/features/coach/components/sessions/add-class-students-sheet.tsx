"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { StudentPickerSheetBody } from "@/features/coach/components/student-picker-sheet-body";
import { useDebouncedSearch } from "@/features/coach/hooks/use-debounced-search";
import { useAddStudentsToSession } from "@/features/coach/hooks/use-session-mutations";
import { useStudentsFeed } from "@/features/coach/hooks/use-students";
import type { Gender } from "@/features/coach/types";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";

export function AddClassStudentsSheet({
  open,
  onOpenChange,
  sessionId,
  clubGender,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sessionId: string;
  clubGender?: Gender;
}) {
  const router = useRouter();
  const { search, setSearch, term, reset } = useDebouncedSearch();
  const [selected, setSelected] = useState<string[]>([]);

  // The server leaves out every student already enrolled in this class, and the submit also adds
  // them to the club, so the picker is one request with no exclusion pass and no page chain.
  const { students, hasMore, error, isLoading, isValidating, mutate, setSize } = useStudentsFeed(
    {
      search: term || undefined,
      gender: clubGender,
      notInSessionId: sessionId,
    },
    { enabled: open },
  );
  const save = useAddStudentsToSession();

  const close = () => {
    reset();
    setSelected([]);
    save.reset();
    onOpenChange(false);
  };

  const toggle = (studentId: string) => {
    setSelected((current) => (current.includes(studentId) ? current.filter((id) => id !== studentId) : [...current, studentId]));
  };

  const submit = async () => {
    try {
      await save.trigger({ sessionId, studentIds: selected });
      toast.success(selected.length === 1 ? "هنرجو به کلاس اضافه شد" : "هنرجوها به کلاس اضافه شدند");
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
        next ? onOpenChange(true) : close();
      }}
      title="افزودن هنرجو به کلاس"
      description="هنرجویان ثبت شده را انتخاب کنید تا هم عضو باشگاه و هم عضو این کلاس شوند"
    >
      <StudentPickerSheetBody
        entries={students.map((student) => ({ id: student.id, name: student.fullName }))}
        search={search}
        onSearchChange={setSearch}
        selectedIds={selected}
        onToggle={toggle}
        isLoading={isLoading}
        errorMessage={error ? apiErrorMessage(error) : undefined}
        onRetry={() => void mutate()}
        emptyMessage={term ? "هنرجویی با این نام پیدا نشد" : "هنرجویی برای افزودن به این کلاس نمانده است"}
        hasMore={hasMore}
        isLoadingMore={isValidating}
        onLoadMore={() => void setSize((current) => current + 1)}
      >
        <AuthFormError message={save.error ? apiErrorMessage(save.error) : ""} />

        <SheetActions secondaryLabel="بستن" onSecondary={close}>
          <Button
            type="button"
            variant="brand"
            className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
            disabled={!selected.length}
            loading={save.isMutating}
            onClick={() => void submit()}
          >
            {save.isMutating ? "در حال افزودن..." : `افزودن ${toPersianDigits(String(selected.length))} هنرجو`}
          </Button>
        </SheetActions>
      </StudentPickerSheetBody>
    </SheetFrame>
  );
}
