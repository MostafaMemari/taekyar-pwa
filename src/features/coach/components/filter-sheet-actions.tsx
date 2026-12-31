"use client";

import { LoadingDots } from "@/components/shared/loading-dots";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { toPersianDigits } from "@/lib/digits";

export function FilterSheetActions({
  activeCount,
  resultCount,
  noun,
  loading = false,
  onClear,
  onClose,
}: {
  activeCount: number;
  resultCount?: number;
  noun: string;
  loading?: boolean;
  onClear: () => void;
  onClose: () => void;
}) {
  return (
    <SheetActions
      className="mt-4"
      secondaryLabel="پاک کردن"
      secondaryDisabled={activeCount === 0}
      onSecondary={() => {
        onClear();
        onClose();
      }}
    >
      <Button
        type="button"
        variant="brand"
        className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
        onClick={onClose}
      >
        {loading ? (
          <>
            <LoadingDots />
            نمایش نتایج
          </>
        ) : resultCount === undefined ? (
          "نمایش نتایج"
        ) : (
          `نمایش ${toPersianDigits(String(resultCount))} ${noun}`
        )}
      </Button>
    </SheetActions>
  );
}
