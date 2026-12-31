"use client";

import { ClipboardList, Send, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { cn } from "@/lib/utils";

const ADD_OPTIONS = [
  {
    key: "quick",
    icon: UserPlus,
    title: "ثبت سریع هنرجو",
    description: "ثبت مشخصات پایه و عضویت در باشگاه و کلاس",
    tile: "bg-brand-50 text-accent-ink",
  },
  {
    key: "full",
    href: "/coach/students/new",
    icon: ClipboardList,
    title: "فرم ثبت هنرجوی جدید",
    description: "ثبت پروفایل کامل هنرجو",
    tile: "bg-info-soft text-info",
  },
  {
    key: "invite",
    href: "/coach/students/invite",
    icon: Send,
    title: "دعوت با شماره تماس یا کد ملی",
    description: "ارسال دعوت نامه به هنرجو",
    tile: "bg-success-soft text-success",
  },
] as const;

export function AddStudentSheet({
  open,
  onOpenChange,
  onQuickCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onQuickCreate?: () => void;
}) {
  const router = useRouter();

  return (
    <SheetFrame open={open} onOpenChange={onOpenChange} title="افزودن هنرجو" description="روش افزودن هنرجوی جدید را انتخاب کنید">
      <div className="flex flex-col gap-2">
        {ADD_OPTIONS.map((option) => (
          <Button
            key={option.key}
            type="button"
            variant="field"
            className="h-auto w-full justify-start gap-3 rounded-(--ui-control-radius) px-3 py-3 whitespace-normal"
            onClick={() => {
              if (option.key === "quick") {
                onOpenChange(false);
                onQuickCreate?.();
                return;
              }
              onOpenChange(false);
              router.push(option.href);
            }}
          >
            <span className={cn("grid size-10 shrink-0 place-items-center rounded-[var(--ui-control-radius)]", option.tile)}>
              <option.icon aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1 text-start">
              <b className="block type-body-strong text-ink-body">{option.title}</b>
              <span className="type-caption text-ink-subtle">{option.description}</span>
            </span>
          </Button>
        ))}
      </div>
    </SheetFrame>
  );
}
