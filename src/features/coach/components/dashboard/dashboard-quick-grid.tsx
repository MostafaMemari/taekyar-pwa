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

type TileTone = "danger" | "warning" | "info" | "success" | "brand";

const TILE_TONES: Record<TileTone, string> = {
  danger: "bg-danger-soft text-danger",
  warning: "bg-warning-soft text-warning",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  brand: "bg-brand-50 text-accent-ink",
};

const TILE =
  "flex w-full cursor-pointer flex-col items-center gap-2 rounded-2xl border border-[var(--card-line)] bg-card py-3.5 shadow-[var(--card-shadow)] transition-transform active:scale-[0.98]";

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

  const tiles: { label: string; icon: typeof Users; tone: TileTone; href?: string; fee?: true }[] = [
    { label: "هنرجویان", icon: Users, tone: "danger", href: "/coach/students" },
    { label: "کلاس ها", icon: CalendarDays, tone: "warning", href: "/coach/sessions" },
    { label: "حضور و غیاب", icon: ClipboardCheck, tone: "info", href: attendanceHref },
    { label: "شهریه", icon: Wallet, tone: "success", fee: true },
    { label: "گزارش ها", icon: ChartColumn, tone: "info", href: "/coach/students/absences" },
    { label: "آزمون فدراسیون", icon: Medal, tone: "brand", href: "/coach/exams" },
  ];

  return (
    <>
      <ul className="grid grid-cols-3 gap-2.5">
        {tiles.map((tile) => {
          const tileBody = (
            <>
              <span className={cn("grid size-12 place-items-center rounded-2xl", TILE_TONES[tile.tone])}>
                <tile.icon className="size-[22px]" aria-hidden="true" />
              </span>
              <span className="text-[12px] leading-4 font-bold text-ink">{tile.label}</span>
            </>
          );

          return (
            <li key={tile.label}>
              {tile.href ? (
                <Link href={tile.href} className={TILE}>
                  {tileBody}
                </Link>
              ) : (
                <button type="button" className={TILE} onClick={() => setPayOpen(true)}>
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
