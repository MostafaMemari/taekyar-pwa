"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { CoachActionMenu } from "@/features/coach/components/coach-action-menu";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { useDeleteStudent } from "@/features/coach/hooks/use-student-mutations";
import { ApiError, apiErrorMessage } from "@/lib/api/client";

const ACTIONS = [{ icon: Pencil, label: "ویرایش اطلاعات هنرجو", href: (id: string) => `/coach/students/${id}/edit` }];

export function StudentDetailActions({
  studentId,
  fullName,
  menuOpen,
  onMenuOpenChange,
}: {
  studentId: string;
  fullName: string;
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const remove = useDeleteStudent();

  const openDelete = () => {
    onMenuOpenChange(false);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await remove.trigger(studentId);
      toast.success("پروفایل هنرجو حذف شد");
      setDeleteOpen(false);
      router.push("/coach/students");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) router.replace("/login");
    }
  };

  return (
    <>
      <SheetFrame open={menuOpen} onOpenChange={onMenuOpenChange} title="عملیات" description={`عملیات قابل انجام برای پرونده ${fullName}`}>
        <CoachActionMenu
          items={[
            ...ACTIONS.map((action) => ({
              icon: action.icon,
              label: action.label,
              onSelect: () => {
                onMenuOpenChange(false);
                router.push(action.href(studentId));
              },
            })),
            { icon: Trash2, label: "حذف پروفایل", tone: "danger" as const, onSelect: openDelete },
          ]}
        />
      </SheetFrame>

      <SheetFrame open={deleteOpen} onOpenChange={setDeleteOpen} title="حذف پروفایل" description="تایید حذف پروفایل هنرجو">
        <p className="rounded-(--ui-control-radius) bg-danger-soft/60 p-3 type-body text-ink-muted">
          با حذف پروفایل {fullName}، تمام سابقه حضور و غیاب و کمربند او نیز حذف می شود. این کار قابل بازگشت نیست
        </p>
        <AuthFormError message={remove.error ? apiErrorMessage(remove.error) : ""} />
        <SheetActions onSecondary={() => setDeleteOpen(false)}>
          <Button
            variant="destructive"
            className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
            loading={remove.isMutating}
            onClick={() => void confirmDelete()}
          >
            {remove.isMutating ? "در حال حذف..." : "حذف پروفایل"}
          </Button>
        </SheetActions>
      </SheetFrame>
    </>
  );
}
