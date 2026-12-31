"use client";

import { useEffect, useRef } from "react";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { useClubFee } from "@/features/coach/hooks/use-fee";
import { useSheetView } from "@/lib/use-sheet-view";
import { ClubFeeForm } from "./club-fee-form";

export function ClubFeeSheet({ open, onOpenChange, clubId }: { open: boolean; onOpenChange: (open: boolean) => void; clubId: string }) {
  const { view: monthOpen, setView: setMonthOpen } = useSheetView(open, false);
  const { data: fee } = useClubFee(open ? clubId : "");
  const awaitingFee = useRef(false);

  useEffect(() => {
    if (!open) {
      awaitingFee.current = false;
      return;
    }
    if (fee === null) {
      awaitingFee.current = true;
      return;
    }
    if (fee && awaitingFee.current) {
      awaitingFee.current = false;
      onOpenChange(false);
    }
  }, [open, fee, onOpenChange]);

  return (
    <SheetFrame
      open={open}
      onOpenChange={onOpenChange}
      onBack={monthOpen ? () => setMonthOpen(false) : undefined}
      title={monthOpen ? "انتخاب ماه و سال" : "ثبت شهریه باشگاه"}
      description={monthOpen ? "ماه و سال را با کشیدن ستون ها انتخاب کنید" : "شهریه ماهانه این باشگاه را برای محاسبه بدهی اعضا ثبت کنید"}
    >
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
        <div className="mt-3 flex flex-col gap-3">
          <ClubFeeForm clubId={clubId} submitLabel="ثبت شهریه برای باشگاه" monthOpen={monthOpen} onMonthOpenChange={setMonthOpen} />
        </div>
      </div>
    </SheetFrame>
  );
}
