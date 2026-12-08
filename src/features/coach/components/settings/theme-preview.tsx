"use client";

import { Bell, CalendarDays, Landmark, LayoutDashboard, Plus, Users } from "lucide-react";
import { useState } from "react";
import { AuthSelect } from "@/components/shared/auth-select";
import { BeltStrip, TaekyarMark } from "@/components/shared/taekyar-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CoachBand } from "@/features/coach/components/coach-band";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { PersonAvatar } from "@/features/coach/components/person-avatar";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { getStudentBeltMeta } from "@/lib/student-belts";
import { cn } from "@/lib/utils";

const PREVIEW_TABS = [
  { value: "members", label: "هنرجویان" },
  { value: "classes", label: "کلاس ها" },
] as const;

const PREVIEW_NAV = [
  { label: "داشبورد", icon: LayoutDashboard },
  { label: "هنرجویان", icon: Users, active: true },
  { label: "باشگاه ها", icon: Landmark },
  { label: "کلاس ها", icon: CalendarDays },
];

const CLUB_OPTIONS = [
  { value: "sepideh", label: "باشگاه سپیده" },
  { value: "aria", label: "باشگاه آریا" },
];

const SAMPLE_BELT = getStudentBeltMeta("dan-2");

const CLUB_STATS = [
  { value: "۲۴", label: "هنرجو" },
  { value: "۳", label: "کلاس" },
  { value: "۱۸", label: "حاضر" },
];

export function ThemePreview() {
  const [tab, setTab] = useState<string>("members");
  const [club, setClub] = useState<string | null>("sepideh");
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div className="overflow-hidden rounded-(--ui-card-radius) shadow-(--ui-card-shadow)">
      <CoachBand>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-11 shrink-0 place-items-center band-control">
              <TaekyarMark className="size-5 text-white" />
            </span>
            <div className="min-w-0">
              <h3 className="page-title truncate">باشگاه سپیده</h3>
              <p className="truncate type-caption text-white">۲۴ هنرجو · سالن ۲</p>
            </div>
          </div>
          <span className="meta-glass shrink-0">
            <Bell className="size-3" aria-hidden="true" />
            اعلان
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="meta-glass">شنبه · ۱۸:۳۰</span>
          <span className="meta-glass">فعال</span>
        </div>
      </CoachBand>

      <div className="-mt-6 rounded-t-(--ui-sheet-radius) px-3.5 pt-4 pb-3.5">
        <Card className="gap-3">
          <CardHeader>
            <CardTitle>کلاس امروز</CardTitle>
            <CardDescription>کاتا · ۱۸:۳۰ تا ۲۰:۰۰</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button type="button" variant="brand" size="sm">
              ثبت حضور
            </Button>
            <Button type="button" variant="outline" size="sm">
              جزئیات
            </Button>
          </CardContent>
        </Card>

        <div className="mt-3">
          <p className="mb-2 type-micro text-ink-subtle">دکمه ها</p>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="brand" size="sm">
              اصلی
            </Button>
            <Button type="button" size="sm">
              پیش فرض
            </Button>
            <Button type="button" variant="secondary" size="sm">
              ثانویه
            </Button>
            <Button type="button" variant="outline" size="sm">
              دور
            </Button>
            <Button type="button" variant="ghost" size="sm">
              شبح
            </Button>
            <Button type="button" variant="destructive" size="sm">
              حذف
            </Button>
            <Button type="button" variant="brand" size="sm" loading>
              ذخیره
            </Button>
            <Button type="button" variant="outline" size="sm" disabled>
              غیرفعال
            </Button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Input className="h-12" placeholder="نام هنرجو" readOnly />
          <AuthSelect value={club} onValueChange={setClub} placeholder="باشگاه" options={CLUB_OPTIONS} placeholderAsOption={false} />
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <StatusBadge tone="success">فعال</StatusBadge>
          <StatusBadge tone="warning">بدهکار</StatusBadge>
          <StatusBadge tone="danger">منقضی</StatusBadge>
          <StatusBadge tone="brand">شهریه</StatusBadge>
          <Badge>برچسب</Badge>
          <Badge variant="outline">خنثی</Badge>
        </div>

        <ToggleGroup
          aria-label="نمونه تب ها"
          value={[tab]}
          onValueChange={(next) => {
            const selected = next[0];
            if (selected) setTab(selected);
          }}
          variant="segmented"
          spacing={1}
          className="mt-3 w-full rounded-(--ui-tab-radius) bg-muted p-1"
        >
          {PREVIEW_TABS.map((option) => (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              className="h-9 flex-1 rounded-(--ui-tab-radius) text-[length:var(--text-caption)] font-bold"
            >
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <nav
          className="coach-tabbar preview-tabbar relative! inset-auto! bottom-auto! z-0 mx-0! mt-3 w-full! max-w-none! grid-cols-4!"
          aria-label="نمونه ناوبری"
        >
          {PREVIEW_NAV.map((item) => {
            const Icon = item.icon;

            return (
              <span key={item.label} className={cn("coach-tab", item.active && "is-active")}>
                <span className="coach-tab-ico">
                  <Icon aria-hidden="true" />
                </span>
                <span>{item.label}</span>
              </span>
            );
          })}
        </nav>

        <Card className="mt-3 flex-row items-center gap-3 px-3 py-3">
          <PersonAvatar name="امیرحسین رضایی" />
          <div className="min-w-0 flex-1">
            <b className="block truncate type-body-strong text-ink">امیرحسین رضایی</b>
            <div className="mt-1 flex flex-wrap gap-1">
              <StatusBadge tone="success">بیمه فعال</StatusBadge>
              <StatusBadge tone="warning">شهریه</StatusBadge>
            </div>
          </div>
          <div className="flex w-14 shrink-0 flex-col items-center gap-1">
            <BeltStrip
              color={SAMPLE_BELT.color}
              bottomColor={SAMPLE_BELT.bottomColor}
              outline={SAMPLE_BELT.outline}
              stripes={SAMPLE_BELT.stripeCount}
              className="size-auto w-12"
            />
            <span className="type-micro text-ink-muted">{SAMPLE_BELT.label}</span>
          </div>
        </Card>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {CLUB_STATS.map((stat) => (
            <Card key={stat.label} size="sm" className="items-center gap-0.5 py-2.5">
              <span className="type-numeric text-ink">{stat.value}</span>
              <span className="type-micro text-ink-subtle">{stat.label}</span>
            </Card>
          ))}
        </div>

        <Button
          type="button"
          variant="outline"
          className="mt-3 h-10 w-full rounded-(--ui-control-radius) type-caption font-bold"
          onClick={() => setSheetOpen(true)}
        >
          <Plus data-icon="inline-start" aria-hidden="true" />
          نمایش شیت
        </Button>
      </div>

      <SheetFrame open={sheetOpen} onOpenChange={setSheetOpen} title="ثبت حضور" subtitle="کلاس کاتا · شنبه" description="نمونه شیت">
        <div className="flex flex-col gap-3">
          <Input placeholder="جست وجوی هنرجو" readOnly />
          <Card size="sm" className="flex-row items-center gap-3 px-3 py-3">
            <PersonAvatar name="امیرحسین رضایی" />
            <div className="min-w-0 flex-1">
              <b className="block truncate type-body-strong text-ink">امیرحسین رضایی</b>
              <span className="mt-0.5 block type-micro text-ink-subtle">{SAMPLE_BELT.label}</span>
            </div>
            <StatusBadge tone="success">حاضر</StatusBadge>
          </Card>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11 flex-1 rounded-(--ui-control-radius)"
              onClick={() => setSheetOpen(false)}
            >
              بازگشت
            </Button>
            <Button
              type="button"
              variant="brand"
              className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
              onClick={() => setSheetOpen(false)}
            >
              ثبت
            </Button>
          </div>
        </div>
      </SheetFrame>
    </div>
  );
}
