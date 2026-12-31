"use client";

import { Check, Copy, Wallet } from "lucide-react";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { LoadingDots } from "@/components/shared/loading-dots";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { useExamStudents } from "@/features/coach/hooks/use-exam-students";
import { membershipChargeOf } from "@/features/coach/lib/students-options";
import type { BeltExamRecord, BeltTransitionRecord, StudentFeedQuery } from "@/features/coach/types";
import { toPersianDigits } from "@/lib/digits";

const COUNT_OPTIONS: (number | null)[] = [10, 25, 50, 100, null];

function chargeLabelOf(membershipYear: number | null): string {
  const charge = membershipChargeOf(membershipYear);
  if (charge === null) return "شارژ ثبت نشده";
  return `${toPersianDigits(String(charge.due))} سال شارژ`;
}

export function CopyNamesSheet({
  open,
  onOpenChange,
  query,
  title,
  headerLines,
  exam = null,
  transitions,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  query: StudentFeedQuery;
  title: string;
  headerLines: string[];
  exam?: BeltExamRecord | null;
  transitions?: BeltTransitionRecord[];
}) {
  const [limit, setLimit] = useState<number | null>(10);
  const [withCharge, setWithCharge] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const eligibilityFilter = exam && transitions ? { exam, transitions } : undefined;
  const eligibilityReady = !exam || Boolean(transitions);
  const students = useExamStudents(query, limit, open && eligibilityReady, eligibilityFilter);
  const isLoading = !eligibilityReady || (students.isLoading && !students.data);

  const list = students.data ?? [];
  const text = [
    ...headerLines,
    `تعداد: ${toPersianDigits(String(list.length))} نفر`,
    "",
    ...list.map((student) => {
      const charge = membershipChargeOf(student.membershipYear);
      const suffix = withCharge && (charge === null || charge.due > 0) ? ` · ${chargeLabelOf(student.membershipYear)}` : "";
      return `${student.fullName}${suffix}`;
    }),
  ].join("\n");

  const copy = async () => {
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("اسامی کپی شد", { id: crypto.randomUUID() });
      setTimeout(() => {
        setCopied(false);
        onOpenChange(false);
      }, 1200);
    } catch {
      setCopyError(true);
    }
  };

  return (
    <SheetFrame open={open} onOpenChange={onOpenChange} title={title} description="تعداد را انتخاب کن و فهرست را کپی کن">
      <div className="flex flex-wrap gap-x-1.5 gap-y-2">
        {COUNT_OPTIONS.map((option) => (
          <Button
            key={String(option)}
            type="button"
            variant={limit === option ? "brand" : "outline"}
            size="sm"
            className="h-9 rounded-(--ui-control-radius) px-3.5 type-caption font-bold tap-target"
            onClick={() => setLimit(option)}
          >
            {option === null ? "همه" : toPersianDigits(String(option))}
          </Button>
        ))}
        <Button
          type="button"
          variant={withCharge ? "brand" : "outline"}
          size="sm"
          className="h-9 gap-1.5 rounded-(--ui-control-radius) px-3.5 type-caption font-bold tap-target"
          onClick={() => setWithCharge((current) => !current)}
          aria-pressed={withCharge}
        >
          <Wallet className="size-3.5" aria-hidden="true" />
          وضعیت شارژ
        </Button>
      </div>

      {students.error ? (
        <p className="type-caption font-bold leading-5 text-danger">
          {students.error instanceof Error ? students.error.message : "خواندن فهرست انجام نشد"}
        </p>
      ) : isLoading ? (
        <div className="flex flex-col gap-1 rounded-(--ui-control-radius) bg-muted/60 p-3" aria-hidden="true">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-4.5 w-full" />
          ))}
        </div>
      ) : (
        <div className="max-h-44 overflow-y-auto no-scrollbar">
          <pre className="rounded-[var(--ui-control-radius)] bg-muted/60 p-3 font-sans text-start type-caption leading-5 whitespace-pre-wrap text-ink-body">
            {text}
          </pre>
        </div>
      )}

      {copyError ? <p className="type-caption font-bold leading-5 text-danger">کپی انجام نشد. دسترسی کلیپ بورد را بررسی کن</p> : null}

      <Button
        type="button"
        variant="brand"
        className="h-11 w-full rounded-(--ui-control-radius) type-body-strong font-bold"
        onClick={() => void copy()}
        disabled={isLoading || !students.data || copied}
      >
        {isLoading ? (
          <LoadingDots />
        ) : copied ? (
          <Check data-icon="inline-start" aria-hidden="true" />
        ) : (
          <Copy data-icon="inline-start" aria-hidden="true" />
        )}
        {copied ? "کپی شد" : isLoading ? "در حال آماده سازی..." : "کپی فهرست"}
      </Button>
    </SheetFrame>
  );
}
