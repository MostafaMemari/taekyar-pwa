"use client";

import { useEffect, useRef, useState } from "react";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { StudentInsuranceForm } from "./student-insurance-form";

export function StudentInsuranceSheet({
  open,
  onOpenChange,
  studentId,
  studentName,
  hasInsurance,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentId: string;
  studentName: string;
  hasInsurance: boolean;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const lastPickerRef = useRef(false);
  if (open) lastPickerRef.current = pickerOpen;
  const view = open ? pickerOpen : lastPickerRef.current;

  useEffect(() => {
    if (!open) setPickerOpen(false);
  }, [open]);

  return (
    <SheetFrame
      open={open}
      onOpenChange={onOpenChange}
      onBack={view ? () => setPickerOpen(false) : undefined}
      title={view ? "انتخاب تاریخ اعتبار بیمه" : "ثبت بیمه ورزشی"}
      subtitle={studentName}
      description={view ? "روز، ماه و سال را با کشیدن ستون ها انتخاب کنید" : "تاریخ اعتبار بیمه سالانه هنرجو را تایید کنید"}
    >
      <StudentInsuranceForm
        studentId={studentId}
        hasInsurance={hasInsurance}
        pickerOpen={view}
        onPickerOpenChange={setPickerOpen}
        onDone={() => onOpenChange(false)}
      />
    </SheetFrame>
  );
}
