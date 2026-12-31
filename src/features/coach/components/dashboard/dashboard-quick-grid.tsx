"use client";

import { CalendarX2, Landmark, Medal, UserPlus, Wallet, Wrench } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ClubSaveSheet } from "@/features/coach/components/clubs/club-save-sheet";
import { FeePaymentSheet } from "@/features/coach/components/clubs/fee/fee-payment-sheet";
import { QuickStudentSheet } from "@/features/coach/components/students/quick-student-sheet";
import { useClubs } from "@/features/coach/hooks/use-clubs";
import { currentFeeMonth } from "@/features/coach/lib/fee-api";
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
  "flex w-full cursor-pointer flex-col items-center gap-2 rounded-[var(--ui-card-radius)] border-[length:var(--ui-card-border-width)] border-[color:var(--ui-card-border)] bg-[var(--ui-card-bg)] py-3.5 shadow-[var(--ui-card-shadow)] transition-transform active:scale-[0.98]";

const TILES: {
  label: string;
  icon: typeof UserPlus;
  tone: TileTone;
  href?: string;
  action?: "fee" | "club" | "student";
}[] = [
  { label: "ثبت هنرجو", icon: UserPlus, tone: "danger", action: "student" },
  { label: "ثبت باشگاه", icon: Landmark, tone: "brand", action: "club" },
  { label: "ثبت شهریه", icon: Wallet, tone: "success", action: "fee" },
  { label: "غیبتی ها", icon: CalendarX2, tone: "info", href: "/coach/students/absences" },
  { label: "آزمون فدراسیون", icon: Medal, tone: "brand", href: "/coach/exams" },
  { label: "ابزارها", icon: Wrench, tone: "info", href: "/coach/tools" },
];

export function DashboardQuickGrid() {
  const [payOpen, setPayOpen] = useState(false);
  const [clubsEnabled, setClubsEnabled] = useState(false);
  const [clubOpen, setClubOpen] = useState(false);
  const [studentOpen, setStudentOpen] = useState(false);
  const { data: clubData } = useClubs(clubsEnabled);

  return (
    <>
      <ul className="grid grid-cols-3 gap-2.5">
        {TILES.map((tile) => {
          const tileBody = (
            <>
              <span className={cn("grid size-12 place-items-center rounded-[var(--ui-control-radius)]", TILE_TONES[tile.tone])}>
                <tile.icon className="size-[22px]" aria-hidden="true" />
              </span>
              <span className="type-caption text-ink">{tile.label}</span>
            </>
          );

          return (
            <li key={tile.label}>
              {tile.href ? (
                <Link href={tile.href} className={TILE}>
                  {tileBody}
                </Link>
              ) : (
                <Button
                  bare
                  type="button"
                  aria-haspopup="dialog"
                  className={TILE}
                  onClick={() => {
                    if (tile.action === "fee") {
                      setClubsEnabled(true);
                      setPayOpen(true);
                    } else if (tile.action === "student") {
                      setStudentOpen(true);
                    } else {
                      setClubOpen(true);
                    }
                  }}
                >
                  {tileBody}
                </Button>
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
      <ClubSaveSheet open={clubOpen} onOpenChange={setClubOpen} />
      <QuickStudentSheet open={studentOpen} onOpenChange={setStudentOpen} />
    </>
  );
}
