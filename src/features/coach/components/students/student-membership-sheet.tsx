"use client";

import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { StudentMembershipForm } from "./student-membership-form";

export function StudentMembershipSheet({
  open,
  onOpenChange,
  studentId,
  studentName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentId: string;
  studentName: string;
}) {
  return (
    <SheetFrame open={open} onOpenChange={onOpenChange} title="تمدید شارژ" subtitle={studentName} description="تایید تمدید سال شارژ هنرجو">
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
        <StudentMembershipForm studentId={studentId} onDone={() => onOpenChange(false)} />
      </div>
    </SheetFrame>
  );
}
