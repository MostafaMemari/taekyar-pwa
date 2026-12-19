"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "@/components/ding-toaster";
import { AuthField } from "@/components/shared/auth-field";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { AuthInput } from "@/components/shared/auth-input";
import { SheetActions } from "@/components/shared/sheet-actions";
import { SheetScrollBody } from "@/components/shared/sheet-scroll-body";
import { Button } from "@/components/ui/button";
import { BillingMonthSelect } from "@/features/coach/components/billing-month-select";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { useSaveClub } from "@/features/coach/hooks/use-club-mutations";
import { useClub } from "@/features/coach/hooks/use-clubs";
import { useSaveClubFee } from "@/features/coach/hooks/use-fee-mutations";
import { type ClubFormValues, clubFormSchema, clubToForm, emptyClubForm } from "@/features/coach/lib/club-form-model";
import { currentFeeMonth, feeMonthOfValue, feeRateFloorMonth } from "@/features/coach/lib/fee-api";
import type { ClubInput } from "@/features/coach/types";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { digitsOnly, formatMoney } from "@/lib/digits";
import { ClubFormFieldsSkeleton } from "./club-form-fields-skeleton";
import { ClubInfoFields } from "./club-info-fields";

export function ClubSaveSheet({ open, onOpenChange, clubId }: { open: boolean; onOpenChange: (open: boolean) => void; clubId?: string }) {
  const [picker, setPicker] = useState(false);
  const [effectiveChoice, setEffectiveChoice] = useState<string | null>(null);
  const [wasOpen, setWasOpen] = useState(open);
  const lastViewRef = useRef(false);
  if (open) lastViewRef.current = picker;
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPicker(false);
      setEffectiveChoice(null);
    }
  }
  const view = open ? picker : lastViewRef.current;

  return (
    <SheetFrame
      open={open}
      onOpenChange={onOpenChange}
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
      <div className={view ? "hidden" : "animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out"}>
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
    setFee("");
  }, [open, club, clubId, reset]);

  const feeInvalid = fee !== "" && Number(fee) <= 0;

  const pending = useRef(false);

  const submit = handleSubmit(async (values) => {
    if (feeInvalid) return;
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
    <form
      noValidate
      className="contents"
      onSubmit={async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (pending.current) return;
        pending.current = true;
        try {
          await submit();
        } finally {
          pending.current = false;
        }
      }}
    >
      <SheetScrollBody className="gap-4">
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
      </SheetScrollBody>

      <SheetActions className="mt-3" onSecondary={() => onOpenChange(false)} secondaryDisabled={isSubmitting}>
        <Button
          type="submit"
          variant="brand"
          className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
          disabled={feeInvalid}
          loading={isSubmitting}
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
    </form>
  );
}
