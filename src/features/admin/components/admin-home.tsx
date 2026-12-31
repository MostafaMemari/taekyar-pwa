"use client";

import { Award, CalendarRange, Globe, LogOut, Scale, ShieldCheck, Trophy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoadingDots } from "@/components/shared/loading-dots";
import { Button } from "@/components/ui/button";
import { AdminMenuCard } from "@/features/admin/components/admin-menu-card";
import { logoutSession } from "@/features/auth/api";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { cn } from "@/lib/utils";

const sections = [
  { href: "/admin/belts", title: "کمربندها", description: "رتبه ها، سطح و بازه اعطا", icon: Award, tile: "bg-brand-50 text-accent-ink" },
  {
    href: "/admin/age-categories",
    title: "رده های سنی",
    description: "بازه تاریخ تولد هر رده",
    icon: CalendarRange,
    tile: "bg-muted text-ink-muted",
  },
  {
    href: "/admin/belt-exams",
    title: "آزمون های کمربند",
    description: "دوره ها، جنسیت و بازه کمربند",
    icon: Trophy,
    tile: "bg-warning-soft text-warning",
  },
  {
    href: "/admin/weight-classes",
    title: "رده های وزنی",
    description: "بازه وزن هر رده سنی",
    icon: Scale,
    tile: "bg-info-soft text-info",
  },
  {
    href: "/admin/federation",
    title: "فدراسیون",
    description: "ورود و همگام سازی هنرجویان مربی",
    icon: Globe,
    tile: "bg-success-soft text-success",
  },
];

export function AdminHome() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const signOut = async () => {
    setPending(true);
    try {
      await logoutSession();
      router.replace("/login");
    } finally {
      setPending(false);
    }
  };

  return (
    <main>
      <CoachBand className={PAGE_ENTER}>
        <CoachBandBar
          title="پنل مدیریت"
          icon={ShieldCheck}
          bell={false}
          chip={<span className="shrink-0 band-control px-2.5 py-1 type-micro font-bold text-white">ادمین</span>}
          action={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="خروج از حساب"
              disabled={pending}
              onClick={signOut}
              className="size-11 shrink-0 band-control text-white"
            >
              {pending ? <LoadingDots /> : <LogOut aria-hidden="true" />}
            </Button>
          }
        />
      </CoachBand>

      <CoachSheet className={cn("flex flex-col gap-2.5", PAGE_ENTER)}>
        {sections.map((section) => (
          <AdminMenuCard
            key={section.href}
            icon={section.icon}
            title={section.title}
            description={section.description}
            tile={section.tile}
            href={section.href}
          />
        ))}
      </CoachSheet>
    </main>
  );
}
