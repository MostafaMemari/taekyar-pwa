"use client";

import { CalendarDays, ChartColumn, ClipboardCheck, Medal, Users, Wallet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FeePaymentSheet } from "@/features/coach/components/clubs/fee/fee-payment-sheet";
import { useClubs } from "@/features/coach/hooks/use-clubs";
import { useSessions } from "@/features/coach/hooks/use-sessions";
import { activeClubIds } from "@/features/coach/lib/coach-data";
import { currentFeeMonth } from "@/features/coach/lib/fee-api";
import { pickNextSession } from "@/features/coach/lib/next-session";
import { cn } from "@/lib/utils";

const TILE = "flex w-full flex-col items-center gap-1.5 rounded-2xl py-2 transition-colors active:bg-muted/60";

export function DashboardQuickGrid() {
  const [now] = useState(() => new Date());
  const [payOpen, setPayOpen] = useState(false);
  const { data: sessions } = useSessions();
  const { data: clubData } = useClubs();

  const activeIds = activeClubIds(clubData?.clubs);
  const next = pickNextSession(
    (sessions?.sessions ?? []).filter((session) => session.isActive && (clubData === undefined || activeIds.has(session.clubId))),
    now,
  );
  const attendanceHref = next ? `/coach/sessions/${next.session.id}/attendance` : "/coach/sessions";

  const tiles: { label: string; icon: typeof Users; href?: string; fee?: true }[] = [
    { label: "هنرجویان", icon: Users, href: "/coach/students" },
    { label: "کلاس ها", icon: CalendarDays, href: "/coach/sessions" },
    { label: "حضور و غیاب", icon: ClipboardCheck, href: attendanceHref },
    { label: "شهریه", icon: Wallet, fee: true },
    { label: "گزارش ها", icon: ChartColumn, href: "/coach/students/absences" },
    { label: "آزمون فدراسیون", icon: Medal, href: "/coach/exams" },
  ];

  return (
    <>
      <ul className="grid grid-cols-3">
        {tiles.map((tile) => {
          const tileBody = (
            <>
              <span className="grid size-11 place-items-center rounded-full bg-muted text-ink-body">
                <tile.icon className="size-[18px]" aria-hidden="true" />
              </span>
              <span className="text-[12px] font-medium text-ink-muted">{tile.label}</span>
            </>
          );

          return (
            <li key={tile.label}>
              {tile.href ? (
                <Link href={tile.href} className={TILE}>
                  {tileBody}
                </Link>
              ) : (
                <button type="button" className={cn(TILE, "cursor-pointer")} onClick={() => setPayOpen(true)}>
                  {tileBody}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <FeePaymentSheet
        open={payOpen}
        onOpenChange={setPayOpen}
        clubId={clubData?.clubs[0]?.id ?? ""}
        clubs={clubData?.clubs}
        month={currentFeeMonth()}
      />
    </>
  );
}
