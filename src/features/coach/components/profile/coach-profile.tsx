"use client";

import { Bell, type LucideIcon, Palette, Pencil, Settings, ShieldCheck } from "lucide-react";
import { Fragment } from "react";
import { BeltStrip } from "@/components/shared/taekyar-mark";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { DetailBand } from "@/features/coach/components/detail-band";
import { ErrorState } from "@/features/coach/components/error-state";
import { MenuLinkRow } from "@/features/coach/components/menu-link-row";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { useCoachProfile } from "@/features/coach/hooks/use-coach-profile";
import { useUnreadNotifications } from "@/features/coach/hooks/use-unread-notifications";
import { coachBeltLabel, GENDER_META } from "@/features/coach/lib/coach-data";
import { beltKeyOf } from "@/features/coach/lib/students-options";
import { apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { imageUrlOf } from "@/lib/images";
import { toJalaliDate } from "@/lib/jalali";
import { PROVINCES } from "@/lib/provinces";
import { getStudentBeltMeta } from "@/lib/student-belts";

const MENU_ITEMS: { icon: LucideIcon; label: string; href: string }[] = [
  { icon: Pencil, label: "ویرایش پروفایل", href: "/coach/profile/edit" },
  { icon: Bell, label: "اعلان ها", href: "/coach/notifications" },
  { icon: ShieldCheck, label: "نشست ها و امنیت", href: "/coach/settings/security" },
  { icon: Palette, label: "نمایش و رنگ", href: "/coach/settings/appearance" },
  { icon: Settings, label: "تنظیمات", href: "/coach/settings" },
];

export function CoachProfile() {
  const { data: profile, error, isLoading, mutate } = useCoachProfile();
  const { data: unread } = useUnreadNotifications();

  if (error) {
    return (
      <main className="px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <ErrorState title="خواندن پروفایل انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />
      </main>
    );
  }

  if (isLoading && !profile) {
    return (
      <main className="px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <Skeleton className="h-40 rounded-[var(--ui-card-radius)]" />
        <Skeleton className="mt-4 h-64 rounded-[var(--ui-card-radius)]" />
      </main>
    );
  }

  if (!profile) return null;

  const beltKey = profile.belt ? beltKeyOf(profile.belt) : null;
  const belt = beltKey ? getStudentBeltMeta(beltKey) : null;
  const province = PROVINCES.find((option) => option.value === profile.province)?.label ?? profile.province;
  const infoRows = [
    { label: "نام و نام خانوادگی", value: profile.fullName },
    { label: "کد ملی", value: toPersianDigits(profile.nationalCode), ltr: true },
    { label: "جنسیت", value: GENDER_META[profile.gender].label },
    { label: "استان", value: province },
    { label: "تاریخ تولد", value: profile.birthDate ? toPersianDigits(toJalaliDate(profile.birthDate)) : "ثبت نشده", ltr: true },
    { label: "شماره موبایل", value: toPersianDigits(profile.mobile), ltr: true },
    { label: "کمربند", value: "", belt: true },
  ];

  return (
    <main className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:duration-300">
      <DetailBand
        title={profile.fullName}
        subtitle={toPersianDigits(profile.mobile)}
        subtitleDir="ltr"
        avatar={
          <Avatar className="band-avatar size-16 shrink-0">
            {imageUrlOf(profile.imageKey) ? <AvatarImage src={imageUrlOf(profile.imageKey) ?? undefined} alt="عکس مربی" /> : null}
            <AvatarFallback className="bg-transparent text-xl font-bold text-white">{profile.fullName.slice(0, 1)}</AvatarFallback>
          </Avatar>
        }
        meta={
          <>
            {beltKey ? (
              <span className="meta-glass">
                {belt ? (
                  <BeltStrip
                    color={belt.color}
                    bottomColor={belt.bottomColor}
                    outline="rgba(255,255,255,0.32)"
                    stripes={belt.stripeCount}
                    className="w-9 shrink-0"
                  />
                ) : null}
                {coachBeltLabel(beltKey)}
              </span>
            ) : null}
            <span className="meta-glass">{province}</span>
          </>
        }
      />

      <CoachSheet className="flex flex-col gap-5">
        <section>
          <SectionHeading title="اطلاعات مربی" />
          <Card className="gap-0 p-0">
            <dl className="px-4 py-2">
              {infoRows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-3 border-b border-[var(--line-2)] py-2.5 last:border-b-0"
                >
                  <dt className="type-caption text-ink-subtle">{row.label}</dt>
                  <dd className="flex items-center gap-1.5 type-caption font-bold text-ink" dir={row.ltr ? "ltr" : undefined}>
                    {row.belt ? (
                      belt && beltKey ? (
                        <>
                          <BeltStrip color={belt.color} stripes={belt.stripeCount} className="size-auto w-9" />
                          <span>{coachBeltLabel(beltKey)}</span>
                        </>
                      ) : (
                        <span>ثبت نشده</span>
                      )
                    ) : (
                      row.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </Card>
        </section>

        <section>
          <SectionHeading title="تنظیمات" />
          <Card className="gap-0 p-0">
            {MENU_ITEMS.map((item, index) => (
              <Fragment key={item.label}>
                {index > 0 ? <Separator /> : null}
                <MenuLinkRow
                  icon={item.icon}
                  label={item.label}
                  href={item.href}
                  badge={item.label === "اعلان ها" && unread ? `${toPersianDigits(String(unread))} خوانده نشده` : undefined}
                />
              </Fragment>
            ))}
          </Card>

          <Card className="mt-3 gap-0 p-0">
            <LogoutButton />
          </Card>
        </section>
      </CoachSheet>
    </main>
  );
}
