"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Smartphone } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { AuthField } from "@/components/shared/auth-field";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { AuthInput } from "@/components/shared/auth-input";
import { AuthPageLead } from "@/components/shared/auth-page-lead";
import { AuthPageTitle } from "@/components/shared/auth-page-title";
import { AuthScreen } from "@/components/shared/auth-screen";
import { Button } from "@/components/ui/button";
import { requestLoginOtp } from "@/features/auth/api";
import { type MobileForm, mobileFormSchema } from "@/features/auth/schemas";
import { apiErrorMessage } from "@/lib/api/client";
import { digitsOnly, toPersianDigits } from "@/lib/digits";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MobileForm>({
    resolver: zodResolver(mobileFormSchema),
    defaultValues: { mobile: digitsOnly(searchParams.get("mobile") ?? "", 11) },
  });

  const submit = handleSubmit(async ({ mobile }) => {
    setError("");

    try {
      await requestLoginOtp(mobile);
      router.push(`/verify?mobile=${mobile}`);
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    }
  });

  const message = error;

  return (
    <AuthScreen
      subtitle="سامانه مدیریت تکواندو"
      backHref="/"
      showHeader={false}
      footer={
        <>
          حساب کاربری ندارید؟
          <Link href="/signup/student" className="inline-block -my-3.5 -ms-0.5 -me-1.5 px-1.5 py-3.5 font-bold text-accent-ink">
            ثبت نام هنرجو
          </Link>
          <span className="mx-1 text-ink-subtle">|</span>
          <Link href="/signup/coach" className="inline-block -my-3.5 -mx-1.5 px-1.5 py-3.5 font-bold text-accent-ink">
            ثبت نام مربی
          </Link>
        </>
      }
    >
      <AuthPageTitle>ورود به حساب</AuthPageTitle>
      <AuthPageLead>شماره موبایل خود را وارد کنید تا کد تایید برای شما ارسال شود</AuthPageLead>

      <form className="mt-7 flex flex-1 flex-col" onSubmit={submit} noValidate>
        <AuthField label="شماره موبایل" htmlFor="mobile" hint={`مثال: ${toPersianDigits("09121234567")}`} error={errors.mobile?.message}>
          <Controller
            control={control}
            name="mobile"
            render={({ field }) => (
              <AuthInput
                id="mobile"
                name={field.name}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                autoFocus
                maxLength={11}
                dir="ltr"
                aria-required="true"
                icon={Smartphone}
                className="text-center text-base font-bold tracking-widest"
                placeholder={toPersianDigits("09121234567")}
                value={toPersianDigits(field.value)}
                onChange={(event) => field.onChange(digitsOnly(event.target.value, 11))}
                onBlur={field.onBlur}
                ref={field.ref}
              />
            )}
          />
        </AuthField>

        <AuthFormError message={message} />

        <div className="cta-dock mt-6">
          <div className="flex items-center gap-2">
            <Button variant="outline" className="h-11 flex-1 rounded-(--ui-control-radius)" render={<Link href="/" />} nativeButton={false}>
              بازگشت
            </Button>
            <Button
              type="submit"
              variant="brand"
              className="h-11 flex-[2] rounded-(--ui-control-radius) type-body-strong font-bold"
              loading={isSubmitting}
            >
              <span>{isSubmitting ? "در حال ارسال..." : "دریافت کد تایید"}</span>
            </Button>
          </div>
        </div>
      </form>
    </AuthScreen>
  );
}
