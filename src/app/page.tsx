import { ChevronLeft, GraduationCap, LogIn, User } from "lucide-react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BeltWatermark, LogoMark } from "@/components/shared/taekyar-mark";
import { ThemeSwitch } from "@/components/shared/theme-switch";
import { GuestOnly } from "@/features/auth/components/guest-only";
import { HOME_BY_ROLE, type SessionRole } from "@/features/auth/session";

export const metadata: Metadata = { title: "خوش آمدید" };

const ROLES: readonly SessionRole[] = ["COACH", "STUDENT", "ADMIN"];

export default async function WelcomePage() {
  const role = (await cookies()).get("ty_role")?.value as SessionRole | undefined;
  if (role && ROLES.includes(role)) redirect(HOME_BY_ROLE[role]);

  return (
    <GuestOnly>
      <main className="app-frame mx-auto flex h-dvh w-full flex-col overflow-y-auto overflow-x-clip">
        <section className="welcome-hero flex min-h-0 flex-1 flex-col px-5 pb-3 pt-[max(1.5rem,env(safe-area-inset-top))] text-center">
          <div className="relative flex items-center justify-between gap-2">
            <span
              className="hero-chip"
              style={{ background: "var(--surface)", color: "var(--ak-ink)", borderColor: "var(--ak-tint-line)" }}
            >
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex size-1.5 rounded-full bg-brand-600" />
              </span>
              سامانه مدیریت باشگاه تکواندو
            </span>
            <ThemeSwitch />
          </div>

          <div className="relative mt-4 flex items-center justify-center gap-3">
            <LogoMark className="size-12 rounded-(--ui-card-radius)" />
            <h1 className="text-[36px] font-extrabold leading-none tracking-tight text-ink">تک یار</h1>
          </div>

          <figure className="relative mx-auto mt-4 min-h-[220px] w-full max-w-[400px] flex-1 bg-[radial-gradient(closest-side_at_50%_58%,var(--ak-soft-2),transparent_72%)]">
            <Image
              src="/images/hero-welcome.webp"
              alt="دو تکواندوکار کمربند مشکی با گوشی همراه در میان نشان های برنامه"
              fill
              priority
              sizes="(max-width: 520px) 92vw, 400px"
              className="object-contain pb-2 motion-safe:animate-[hero-art-in_520ms_cubic-bezier(0.22,1,0.36,1)_both]"
            />
          </figure>
        </section>

        <section className="welcome-sheet mx-auto w-full">
          <h2 className="text-[17px] font-extrabold text-ink">شروع کنید</h2>

          <div className="mt-3 flex flex-col gap-2.5">
            <Link href="/signup/student" className="role-card role-card-hero">
              <span className="role-ico">
                <User className="size-6" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <b className="block text-[15px] font-extrabold text-(--ui-brand-ink)">هنرجو هستم</b>
                <span className="role-sub">ثبت نام هنرجو: کمربند، بیمه و مشخصات</span>
              </span>
              <ChevronLeft className="size-5 shrink-0 text-(--ui-brand-ink)" aria-hidden="true" />
              <BeltWatermark />
            </Link>

            <Link href="/signup/coach" className="role-card">
              <span className="role-ico role-ico-soft">
                <GraduationCap className="size-6" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <b className="block text-[14px] font-extrabold text-ink">مربی هستم</b>
                <span className="role-sub">ثبت نام مربی و ساخت باشگاه</span>
              </span>
              <ChevronLeft className="size-5 shrink-0 text-ink-subtle" aria-hidden="true" />
            </Link>

            <Link href="/login" className="role-card">
              <span className="role-ico role-ico-soft bg-surface-sunken text-ink-body">
                <LogIn className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <b className="block text-[14px] font-extrabold text-ink">قبلاً ثبت نام کرده ام</b>
                <span className="role-sub">ورود با شماره موبایل و کد تایید</span>
              </span>
              <ChevronLeft className="size-5 shrink-0 text-ink-subtle" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
    </GuestOnly>
  );
}
