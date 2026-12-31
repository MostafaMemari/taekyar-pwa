"use client";

import { Check, Copy } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "@/components/ding-toaster";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { useAgeCategories } from "@/features/coach/hooks/use-age-categories";
import { useWeightClassSuggestion } from "@/features/coach/hooks/use-weight-class";
import { GENDER_META } from "@/features/coach/lib/coach-data";
import type { AgeCategoryRecord, StudentDetailRecord } from "@/features/coach/types";
import { toPersianDigits } from "@/lib/digits";
import { toJalaliDate } from "@/lib/jalali";
import { PROVINCES } from "@/lib/provinces";

const NOT_SET = "ثبت نشده";

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-10 items-center justify-between gap-3 border-b border-[var(--line-2)] px-4 last:border-b-0">
      <dt className="shrink-0 type-caption text-ink-muted">{label}</dt>
      <dd className="min-w-0 truncate type-body-strong text-ink">{children}</dd>
    </div>
  );
}

function NationalCodeRow({ nationalCode }: { nationalCode: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(nationalCode);
      setCopied(true);
      toast.success("کد ملی کپی شد", { id: crypto.randomUUID() });
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <InfoRow label="کد ملی">
      <span className="inline-flex items-center gap-1.5">
        {toPersianDigits(nationalCode)}
        <Button
          bare
          type="button"
          aria-label="کپی کد ملی"
          onClick={() => void copy()}
          className="relative grid size-6 place-items-center rounded-(--ui-control-radius) text-ink-subtle transition-colors after:absolute after:-inset-2.5 hover:bg-muted hover:text-ink"
        >
          {copied ? <Check className="size-3.5 text-success" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
        </Button>
      </span>
    </InfoRow>
  );
}

function PhoneRow({ label, value }: { label: string; value: string | null }) {
  return (
    <InfoRow label={label}>
      {value ? (
        <a href={`tel:${value}`} dir="ltr" className="text-accent-ink underline-offset-4 hover:underline">
          {toPersianDigits(value)}
        </a>
      ) : (
        NOT_SET
      )}
    </InfoRow>
  );
}

function nextDayIso(iso: string) {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function ageCategoryForBirthDate(birthDate: string | null, categories: AgeCategoryRecord[]) {
  if (!birthDate) return null;
  const day = birthDate.slice(0, 10);
  return categories.find((category) => day >= category.startDate.slice(0, 10) && day < nextDayIso(category.endDate)) ?? null;
}

function StudentWeightClassRow({ student }: { student: StudentDetailRecord }) {
  const { data: categories } = useAgeCategories();
  const category = ageCategoryForBirthDate(student.birthDate, categories ?? []);
  const weightKg = student.weight ? Number(student.weight) : null;
  const ready = category !== null && weightKg !== null && weightKg > 0;
  const { data: suggestion, error } = useWeightClassSuggestion(
    ready ? { ageCategoryId: category.id, gender: student.gender, weightKg } : null,
  );

  let value: ReactNode = NOT_SET;
  if (ready) {
    if (error) value = <span className="text-ink-subtle">در دسترس نیست</span>;
    else if (!suggestion) value = <Skeleton className="h-5.5 w-20" />;
    else value = suggestion.weightClass.label;
  }

  return <InfoRow label="رده وزنی پیشنهادی">{value}</InfoRow>;
}

export function StudentSpecsPanel({ student }: { student: StudentDetailRecord }) {
  const dimensions =
    student.height && student.weight
      ? `${toPersianDigits(student.height)} سانتی متر · ${toPersianDigits(student.weight)} کیلوگرم`
      : NOT_SET;
  const province = PROVINCES.find((option) => option.value === student.province)?.label ?? student.province ?? NOT_SET;

  return (
    <div className="flex flex-col gap-4">
      <section>
        <SectionHeading title="شناسنامه" />
        <Card className="gap-0 py-1">
          <NationalCodeRow nationalCode={student.nationalCode} />
          <InfoRow label="تاریخ تولد">{student.birthDate ? toJalaliDate(student.birthDate) : NOT_SET}</InfoRow>
          <InfoRow label="جنسیت">{GENDER_META[student.gender].label}</InfoRow>
          <InfoRow label="استان">{province}</InfoRow>
        </Card>
      </section>

      <section>
        <SectionHeading title="تماس" />
        <Card className="gap-0 py-1">
          <PhoneRow label="شماره تماس" value={student.phoneNumber} />
          <PhoneRow label="تلفن ثابت" value={student.landlineNumber} />
          <InfoRow label="نام پدر">{student.fatherName || NOT_SET}</InfoRow>
        </Card>
      </section>

      <section>
        <SectionHeading title="پرونده" />
        <Card className="gap-0 py-1">
          <InfoRow label="قد / وزن">{dimensions}</InfoRow>
          <StudentWeightClassRow student={student} />
          <InfoRow label="انقضای عکس پرونده">{student.expireImageDate ? toJalaliDate(student.expireImageDate) : NOT_SET}</InfoRow>
          <InfoRow label="تاریخ ثبت پرونده">{toJalaliDate(student.createdAt)}</InfoRow>
        </Card>
      </section>
    </div>
  );
}
