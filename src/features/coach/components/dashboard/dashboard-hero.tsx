"use client";

import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BeltStrip } from "@/components/shared/taekyar-mark";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBell } from "@/features/coach/components/coach-bell";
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
    <Avatar className="size-11 border border-white/20 bg-white/10 text-white after:border-transparent">
      {src ? <AvatarImage src={src} alt="عکس مربی" /> : null}
      <AvatarFallback className="bg-transparent text-[15px] font-extrabold text-white/85">{name ? name.slice(0, 1) : null}</AvatarFallback>
    </Avatar>
  );
}

export function DashboardHero() {
  const [now] = useState(() => new Date());
  const { data: profile } = useCoachProfile();
  const belt = profile?.belt ? getStudentBeltMeta(beltKeyOf(profile.belt)) : null;

  return (
    <CoachBand>
      <div className="flex h-11 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link href="/coach/profile" aria-label="پرونده مربی" className="shrink-0">
            <CoachAvatar name={profile?.fullName} imageKey={profile?.imageKey} />
          </Link>
          <div className="min-w-0">
            <h1 className="min-w-0 truncate text-[17px] font-extrabold leading-6 text-white">{profile?.fullName ?? ""}</h1>
          </div>
        </div>
        <CoachBell />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[12px] font-medium tabular-nums text-white/70">
          <CalendarDays className="size-3.5 shrink-0 text-white/55" aria-hidden="true" />
          {WEEK_DAY_META[todayWeekDay()].label} {toPersianDigits(toJalaliDate(now.toISOString()))}
        </span>

        {belt ? (
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 py-1 pe-3 ps-2 text-[12px] font-medium text-white/70">
            <BeltStrip
              color={belt.color}
              bottomColor={belt.bottomColor}
              outline="rgba(255,255,255,0.32)"
              stripes={belt.stripeCount}
              className="w-9 shrink-0"
            />
            کمربند <b className="font-bold text-white/85">{belt.label}</b>
          </span>
        ) : null}
      </div>
    </CoachBand>
  );
}
