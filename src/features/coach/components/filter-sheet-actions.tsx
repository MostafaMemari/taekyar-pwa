"use client";

import { Loader2 } from "lucide-react";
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
            <Loader2 data-icon="inline-start" className="animate-spin" aria-hidden="true" />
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
