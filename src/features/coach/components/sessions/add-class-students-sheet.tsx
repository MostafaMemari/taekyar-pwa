"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
  const { search, setSearch, term, reset } = useDebouncedSearch();
  const [selected, setSelected] = useState<string[]>([]);

  const { students, hasMore, error, isLoading, isValidating, mutate, setSize } = useStudentsFeed(
    {
      search: term || undefined,
      gender: clubGender,
    },
    { enabled: open },
  );
  const save = useAddStudentsToSession();

  const existing = new Set(existingStudentIds);
  const visible = students.filter((student) => !existing.has(student.id));

  useEffect(() => {
    if (open && !isLoading && !isValidating && !error && visible.length === 0 && hasMore) void setSize((current) => current + 1);
  }, [error, hasMore, isLoading, isValidating, open, setSize, visible.length]);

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
      await save.trigger({
        sessionId,
        clubId,
        studentIds: selected,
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
        next ? onOpenChange(true) : close();
      }}
      title="افزودن هنرجو به کلاس"
      description="هنرجویان ثبت شده را انتخاب کنید تا هم عضو باشگاه و هم عضو این کلاس شوند"
    >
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
              : "هنوز هنرجویی ثبت نشده است. ابتدا در بخش هنرجویان یک پرونده بسازید، بعد او را به این کلاس اضافه کنید"
            : "هنرجوی دیگری برای افزودن نمانده است"
        }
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
