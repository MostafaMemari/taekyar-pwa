"use client";

import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BeltStrip } from "@/components/shared/taekyar-mark";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBell } from "@/features/coach/components/coach-bell";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { useCoachProfile } from "@/features/coach/hooks/use-coach-profile";
import { todayWeekDay, WEEK_DAY_META } from "@/features/coach/lib/coach-data";
import { beltKeyOf } from "@/features/coach/lib/students-options";
import { toPersianDigits } from "@/lib/digits";
import { imageUrlOf } from "@/lib/images";
import { toJalaliDate } from "@/lib/jalali";
import { getStudentBeltMeta } from "@/lib/student-belts";

function CoachAvatar({ name, imageKey }: { name?: string; imageKey?: string | null }) {
  const src = imageUrlOf(imageKey);

  return (
    <Avatar className="band-avatar size-11 text-white after:border-transparent">
      {src ? <AvatarImage src={src} alt="عکس مربی" /> : null}
      <AvatarFallback className="bg-transparent type-section text-white">{name ? name.slice(0, 1) : null}</AvatarFallback>
    </Avatar>
  );
}

export function DashboardHero() {
  const [now] = useState(() => new Date());
  const { data: profile } = useCoachProfile();
  const belt = profile?.belt ? getStudentBeltMeta(beltKeyOf(profile.belt)) : null;

  return (
    <CoachBand className={PAGE_ENTER}>
      <div className="flex h-11 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link href="/coach/profile" aria-label="پرونده مربی" className="shrink-0">
            <CoachAvatar name={profile?.fullName} imageKey={profile?.imageKey} />
          </Link>
          <div className="min-w-0">
            <h1 className="min-w-0 truncate type-heading text-white">{profile?.fullName ?? ""}</h1>
          </div>
        </div>
        <CoachBell />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="band-control inline-flex items-center gap-1.5 px-2.5 py-1 type-caption tabular-nums text-white">
          <CalendarDays className="size-3.5 shrink-0 text-white" aria-hidden="true" />
          {WEEK_DAY_META[todayWeekDay()].label} {toPersianDigits(toJalaliDate(now.toISOString()))}
        </span>

        {belt ? (
          <span className="band-control inline-flex items-center gap-2 py-1 pe-3 ps-2 type-caption text-white">
            <BeltStrip
              color={belt.color}
              bottomColor={belt.bottomColor}
              outline="rgba(255,255,255,0.32)"
              stripes={belt.stripeCount}
              className="w-9 shrink-0"
            />
            کمربند <b className="font-bold text-white">{belt.label}</b>
          </span>
        ) : null}
      </div>
    </CoachBand>
  );
}
