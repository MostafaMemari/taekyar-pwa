"use client";

import { Bell, type LucideIcon, MapPin, Palette, Pencil, Settings, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
import { CoachBeltChip } from "@/features/coach/components/coach-belt-chip";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { ErrorState } from "@/features/coach/components/error-state";
import { MenuLinkRow } from "@/features/coach/components/menu-link-row";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { CoachProfileSkeleton } from "@/features/coach/components/profile/coach-profile-skeleton";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { useCoachProfile } from "@/features/coach/hooks/use-coach-profile";
import { useUnreadNotifications } from "@/features/coach/hooks/use-unread-notifications";
import { GENDER_META } from "@/features/coach/lib/coach-data";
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

  if (isLoading && !profile) return <CoachProfileSkeleton />;

  if (!profile) return null;

  const beltKey = profile.belt ? beltKeyOf(profile.belt) : null;
  const belt = beltKey ? getStudentBeltMeta(beltKey) : null;
  const province = PROVINCES.find((option) => option.value === profile.province)?.label ?? profile.province;
  const infoRows = [
    { label: "کد ملی", value: toPersianDigits(profile.nationalCode), ltr: true },
    { label: "جنسیت", value: GENDER_META[profile.gender].label },
    { label: "تاریخ تولد", value: profile.birthDate ? toPersianDigits(toJalaliDate(profile.birthDate)) : "ثبت نشده", ltr: true },
    { label: "شماره موبایل", value: toPersianDigits(profile.mobile), ltr: true },
  ];

  return (
    <main>
      <CoachBand className={PAGE_ENTER}>
        <CoachBandBar
          icon={UserRound}
          title="پروفایل"
          chip={<span className="inline-flex shrink-0 items-center band-control px-2.5 py-1 type-micro font-bold text-white">مربی</span>}
          action={
            <Button
              variant="ghost"
              size="icon"
              aria-label="ویرایش پروفایل"
              className="size-11 shrink-0 band-control text-white"
              render={<Link href="/coach/profile/edit" />}
              nativeButton={false}
            >
              <Pencil aria-hidden="true" />
            </Button>
          }
        />

        <div className="mt-4 flex items-center gap-3.5">
          <Avatar className="band-avatar size-16 shrink-0">
            {imageUrlOf(profile.imageKey) ? <AvatarImage src={imageUrlOf(profile.imageKey) ?? undefined} alt="عکس مربی" /> : null}
            <AvatarFallback className="bg-transparent type-heading text-white">{profile.fullName.slice(0, 1)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h2 className="page-title truncate">{profile.fullName}</h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {belt && beltKey ? <CoachBeltChip belt={belt} label={belt.label} /> : <span className="meta-glass">بدون کمربند</span>}
              <span className="meta-glass">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                {province}
              </span>
            </div>
          </div>
        </div>
      </CoachBand>

      <CoachSheet className={`flex flex-col gap-5 ${PAGE_ENTER}`}>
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
                    {row.value}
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
