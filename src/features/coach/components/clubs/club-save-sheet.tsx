"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "@/components/ding-toaster";
import { AuthField } from "@/components/shared/auth-field";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { AuthInput } from "@/components/shared/auth-input";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { BillingMonthSelect } from "@/features/coach/components/billing-month-select";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { useSaveClub } from "@/features/coach/hooks/use-club-mutations";
import { useClub } from "@/features/coach/hooks/use-clubs";
import { useSaveClubFee } from "@/features/coach/hooks/use-fee-mutations";
import type { ClubInput } from "@/features/coach/lib/club-api";
import { type ClubFormValues, clubFormSchema, clubToForm, emptyClubForm } from "@/features/coach/lib/club-form-model";
import { currentFeeMonth, feeMonthOfValue, feeRateFloorMonth } from "@/features/coach/lib/fee-api";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { digitsOnly, formatMoney } from "@/lib/digits";
import { ClubFormFieldsSkeleton } from "./club-form-fields-skeleton";
import { ClubInfoFields } from "./club-info-fields";

export function ClubSaveSheet({ open, onOpenChange, clubId }: { open: boolean; onOpenChange: (open: boolean) => void; clubId?: string }) {
  // The month wheels swap this sheet's view instead of stacking a second sheet on top of it.
  const [picker, setPicker] = useState(false);
  const lastViewRef = useRef(false);
  if (picker) lastViewRef.current = true;
  const view = open ? picker : lastViewRef.current;
  const [effectiveChoice, setEffectiveChoice] = useState<string | null>(null);

  useEffect(() => {
    if (open) setEffectiveChoice(null);
  }, [open]);

  return (
    <SheetFrame
      open={open}
      onOpenChange={(next) => {
        if (next) setPicker(false);
        onOpenChange(next);
      }}
      onBack={view ? () => setPicker(false) : undefined}
      title={view ? "انتخاب ماه و سال" : clubId ? "ویرایش باشگاه" : "ثبت باشگاه جدید"}
      description={
        view
          ? "ماه و سال را با کشیدن ستون ها انتخاب کنید"
          : clubId
            ? "نام و آدرس باشگاه را ویرایش کنید"
            : "نام باشگاه را وارد کنید و در صورت نیاز شهریه ماهانه را ثبت کنید"
      }
    >
      <div className={view ? "hidden" : ""}>
        <ClubSaveSheetForm
          open={open}
          onOpenChange={onOpenChange}
          clubId={clubId}
          effectiveChoice={effectiveChoice}
          onEffectiveChoiceChange={setEffectiveChoice}
          onOpenMonthPicker={() => setPicker(true)}
        />
      </div>
      {view ? (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
          <BillingMonthSelect
            embedded
            value={effectiveChoice}
            onValueChange={setEffectiveChoice}
            onDone={() => setPicker(false)}
            onCancel={() => setPicker(false)}
          />
        </div>
      ) : null}
    </SheetFrame>
  );
}

// Stays mounted inside the always-mounted sheet; refills once per open so a fresh create never
// inherits the previous entries and a revalidation while typing never clobbers them.
function ClubSaveSheetForm({
  open,
  onOpenChange,
  clubId,
  effectiveChoice,
  onEffectiveChoiceChange,
  onOpenMonthPicker,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clubId?: string;
  effectiveChoice: string | null;
  onEffectiveChoiceChange: (value: string | null) => void;
  onOpenMonthPicker: () => void;
}) {
  const router = useRouter();
  const { data: club, isLoading } = useClub(clubId);
  const save = useSaveClub(clubId);
  const saveFee = useSaveClubFee();
  // The first fee rides the create flow; edits are handled on the fee page.
  const [fee, setFee] = useState("");

  const {
    control,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ClubFormValues>({
    resolver: zodResolver(clubFormSchema),
    defaultValues: emptyClubForm,
  });

  const filled = useRef(false);

  useEffect(() => {
    if (!open) {
      filled.current = false;
      return;
    }
    if (filled.current || (clubId !== undefined && !club)) return;

    filled.current = true;
    reset(club ? clubToForm(club) : emptyClubForm);
    // The fee draft rides the form refill: a fresh create must not inherit the previous entries either.
    setFee("");
  }, [open, club, clubId, reset]);

  const feeInvalid = fee !== "" && Number(fee) <= 0;

  const submit = handleSubmit(async (values) => {
    const input: ClubInput = { name: values.name, address: values.address || null };

    try {
      const saved = await save.trigger(input);
      try {
        if (fee !== "")
          await saveFee.trigger({
            clubId: saved.id,
            monthlyAmount: Number(fee),
            effective: feeMonthOfValue(effectiveChoice) ?? undefined,
          });
      } catch (feeError) {
        if (feeError instanceof ApiError && feeError.status === 401) {
          router.replace("/login");
          return;
        }
        toast.error(apiErrorMessage(feeError));
      }
      toast.success(clubId ? "باشگاه ذخیره شد" : "باشگاه ثبت شد");
      onOpenChange(false);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
      else toast.error(apiErrorMessage(requestError));
    }
  });

  return (
    <>
      <div className="no-scrollbar -mx-1.5 -mb-1.5 mt-3 flex max-h-[68dvh] flex-col gap-4 overflow-y-auto px-1.5 pb-1.5">
        {clubId !== undefined && isLoading && !club ? (
          <ClubFormFieldsSkeleton />
        ) : (
          <ClubInfoFields control={control} nameError={errors.name?.message} addressError={errors.address?.message} />
        )}
        {clubId !== undefined ? null : (
          <>
            <AuthField label="شهریه ماهانه (تومان)" htmlFor="clubSaveFee" optional>
              <AuthInput
                id="clubSaveFee"
                inputMode="numeric"
                dir="ltr"
                maxLength={15}
                value={fee === "" ? "" : formatMoney(fee)}
                onChange={(event) => setFee(digitsOnly(event.target.value, 12))}
              />
            </AuthField>
            <BillingMonthSelect
              value={effectiveChoice}
              onValueChange={onEffectiveChoiceChange}
              onOpenRequest={onOpenMonthPicker}
              label="شروع اعتبار این نرخ از"
              hint="ماه های قبل از این نرخ، با نرخ معتبر خودشان محاسبه می شوند"
              minMonth={feeRateFloorMonth()}
              maxMonth={currentFeeMonth()}
            />
          </>
        )}
        <AuthFormError message={save.error ? apiErrorMessage(save.error) : ""} />
      </div>

      <SheetActions className="mt-3" onSecondary={() => onOpenChange(false)} secondaryDisabled={isSubmitting}>
        <Button
          type="button"
          variant="brand"
          className="h-11 flex-[2] rounded-(--ui-control-radius) text-[12px] font-bold"
          disabled={feeInvalid}
          loading={isSubmitting}
          onClick={() => void submit()}
        >
          {isSubmitting
            ? clubId !== undefined
              ? "در حال ذخیره..."
              : "در حال ایجاد..."
            : clubId !== undefined
              ? "ذخیره تغییرات"
              : "ایجاد باشگاه"}
        </Button>
      </SheetActions>
    </>
  );
}
