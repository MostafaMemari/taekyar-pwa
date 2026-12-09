"use client";

import { CalendarDays } from "lucide-react";
import { AuthSelect } from "@/components/shared/auth-select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { FilterSheetActions } from "@/features/coach/components/filter-sheet-actions";
import { FilterSheetSection } from "@/features/coach/components/filter-sheet-section";

export function FeeDebtorsFiltersSheet({
  open,
  onOpenChange,
  status,
  membership,
  minMonths,
  sessionId,
  sessions,
  onStatusChange,
  onMembershipChange,
  onMinMonthsChange,
  onSessionChange,
  onClear,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  status: string;
  membership: string;
  minMonths: string;
  sessionId: string | null;
  sessions: { id: string; name: string }[];
  onStatusChange: (value: string) => void;
  onMembershipChange: (value: string) => void;
  onMinMonthsChange: (value: string) => void;
  onSessionChange: (value: string | null) => void;
  onClear: () => void;
}) {
  const activeCount =
    (status !== "ALL" ? 1 : 0) + (membership !== "active" ? 1 : 0) + (minMonths !== "1" ? 1 : 0) + (sessionId !== null ? 1 : 0);

  return (
    <SheetFrame
      open={open}
      onOpenChange={onOpenChange}
      title="فیلتر بدهکاران"
      description="وضعیت بدهی، عضویت و تعداد ماه بدهی را برای محدود کردن فهرست انتخاب کنید"
    >
      <div className="mt-3 flex flex-col gap-5">
        <FilterSheetSection title="وضعیت بدهی">
          <ToggleGroup
            value={status ? [status] : []}
            onValueChange={(next) => onStatusChange(next[0] ?? "ALL")}
            variant="filter"
            size="lg"
            spacing={1.5}
            className="grid w-full grid-cols-3"
            aria-label="فیلتر وضعیت بدهی"
          >
            {[
              { value: "ALL", label: "همه" },
              { value: "UNPAID", label: "پرداخت نشده" },
              { value: "PARTIAL", label: "ناقص" },
            ].map((option) => (
              <ToggleGroupItem key={option.value} value={option.value} className="rounded-[var(--ui-control-radius)] px-1">
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </FilterSheetSection>

        <FilterSheetSection title="وضعیت عضویت">
          <ToggleGroup
            value={membership ? [membership] : []}
            onValueChange={(next) => onMembershipChange(next[0] ?? "ALL")}
            variant="filter"
            size="lg"
            spacing={1.5}
            className="grid w-full grid-cols-3"
            aria-label="فیلتر وضعیت عضویت"
          >
            {[
              { value: "ALL", label: "همه" },
              { value: "active", label: "فعال" },
              { value: "inactive", label: "غیرفعال" },
            ].map((option) => (
              <ToggleGroupItem key={option.value} value={option.value} className="rounded-[var(--ui-control-radius)] px-1">
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </FilterSheetSection>

        <FilterSheetSection title="سانس">
          <AuthSelect
            id="debtorSession"
            icon={CalendarDays}
            placeholder="انتخاب سانس"
            value={sessionId ?? "ALL"}
            onValueChange={(value) => onSessionChange(value === "ALL" ? null : value)}
            options={[{ value: "ALL", label: "همه سانس ها" }, ...sessions.map((session) => ({ value: session.id, label: session.name }))]}
          />
        </FilterSheetSection>

        <FilterSheetSection title="حداقل بدهی">
          <ToggleGroup
            value={minMonths ? [minMonths] : []}
            onValueChange={(next) => onMinMonthsChange(next[0] ?? "1")}
            variant="filter"
            size="lg"
            spacing={1.5}
            className="grid w-full grid-cols-2"
            aria-label="فیلتر حداقل بدهی"
          >
            {[
              { value: "1", label: "همه ماه ها" },
              { value: "2", label: "۲+ ماه" },
              { value: "3", label: "۳+ ماه" },
              { value: "6", label: "۶+ ماه" },
            ].map((option) => (
              <ToggleGroupItem key={option.value} value={option.value} className="rounded-[var(--ui-control-radius)] px-1">
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </FilterSheetSection>
      </div>

      <FilterSheetActions activeCount={activeCount} noun="بدهکار" onClear={onClear} onClose={() => onOpenChange(false)} />
    </SheetFrame>
  );
}
