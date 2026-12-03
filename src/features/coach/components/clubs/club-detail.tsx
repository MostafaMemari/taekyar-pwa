"use client";

import { EllipsisVertical, Plus, UserPlus, Wallet } from "lucide-react";
import Link from "next/link";
import { parseAsStringEnum, useQueryState } from "nuqs";
import { useState } from "react";
import { NotFoundScreen } from "@/components/shared/not-found-screen";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CoachPageHeader } from "@/features/coach/components/coach-page-header";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { ErrorState } from "@/features/coach/components/error-state";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { SessionSaveSheet } from "@/features/coach/components/sessions/session-save-sheet";
import { useClub, useClubStudentCount } from "@/features/coach/hooks/use-clubs";
import { useSessionStudentCounts, useSessions } from "@/features/coach/hooks/use-sessions";
import type { ClubRecord } from "@/features/coach/lib/club-api";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { AddClubStudentsSheet } from "./add-club-students-sheet";
import { ClubBand } from "./club-band";
import { ClubClasses } from "./club-classes";
import { ClubClassesSkeleton } from "./club-classes-skeleton";
import { ClubDetailActions } from "./club-detail-actions";
import { ClubDetailSkeleton } from "./club-detail-skeleton";
import { ClubMembers } from "./club-members";
import { ClubSaveSheet } from "./club-save-sheet";

const CLUB_TABS = ["classes", "members"];

export function ClubDetail({ clubId }: { clubId: string }) {
  const { data: club, error, mutate } = useClub(clubId);
  const { data: studentCount, error: countError, mutate: mutateCount } = useClubStudentCount(clubId);

  const readError = error ?? countError;

  if (readError) {
    const missing = readError instanceof ApiError && readError.status === 404;

    return (
      <main className="px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <CoachPageHeader title="مشخصات باشگاه" backHref="/coach/clubs" />
        {missing ? (
          <NotFoundScreen
            className="mt-4"
            title="این باشگاه پیدا نشد"
            description="باشگاهی با این نشانی در فهرست شما نیست. ممکن است حذف شده باشد"
            backHref="/coach/clubs"
            backLabel="بازگشت به باشگاه ها"
          />
        ) : (
          <ErrorState
            className="mt-4"
            title="خواندن باشگاه انجام نشد"
            message={apiErrorMessage(readError)}
            onRetry={() => {
              void mutate();
              void mutateCount();
            }}
          />
        )}
      </main>
    );
  }

  if (!club) return <ClubDetailSkeleton />;

  return <ClubDetailScreen club={club} studentCount={studentCount} />;
}

function ClubDetailScreen({ club, studentCount }: { club: ClubRecord; studentCount?: number }) {
  const { data: sessionData, error: sessionError, isLoading: sessionsLoading, mutate: mutateSessions } = useSessions();
  const sessions = (sessionData?.sessions ?? []).filter((session) => session.clubId === club.id);
  const { data: memberCounts } = useSessionStudentCounts(sessions.map((session) => session.id));

  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [addStudentsOpen, setAddStudentsOpen] = useState(false);
  // The tab lives in the URL, so a refresh or a shared link opens the same section.
  const [tab, setTab] = useQueryState("tab", parseAsStringEnum(CLUB_TABS).withDefault("classes"));
  // An inactive club takes no new records; editing its info and cancelling payments stay allowed.
  const clubInactive = !club.isActive;

  return (
    <main>
      <ClubBand
        className={PAGE_ENTER}
        club={club}
        studentCount={studentCount}
        backHref="/coach/clubs"
        action={
          <Button
            variant="ghost"
            size="icon"
            aria-label="عملیات بیشتر"
            className="size-11 rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"
            onClick={() => setMenuOpen(true)}
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        }
      />

      <CoachSheet className={cn("flex flex-col gap-4 pb-44", PAGE_ENTER)}>
        {clubInactive ? (
          <p className="rounded-xl bg-muted/60 p-3 text-[12px] font-semibold leading-5 text-ink-subtle">
            این باشگاه غیرفعال است و امکان ثبت کلاس، هنرجو یا شهریه وجود ندارد
          </p>
        ) : null}

        <ToggleGroup
          aria-label="بخش های باشگاه"
          value={[tab]}
          onValueChange={(next) => {
            const selected = next[0] as (typeof CLUB_TABS)[number] | undefined;
            if (selected) void setTab(selected);
          }}
          variant="segmented"
          spacing={1}
          className="w-full rounded-full bg-muted p-1"
        >
          <ToggleGroupItem value="classes" className="h-9 flex-1 rounded-full text-[12px] font-bold">
            کلاس های باشگاه
          </ToggleGroupItem>
          <ToggleGroupItem value="members" className="h-9 flex-1 rounded-full text-[12px] font-bold">
            هنرجویان باشگاه
          </ToggleGroupItem>
        </ToggleGroup>

        {tab === "classes" ? (
          sessionError ? (
            <ErrorState title="خواندن کلاس ها انجام نشد" message={apiErrorMessage(sessionError)} onRetry={() => void mutateSessions()} />
          ) : sessionsLoading ? (
            <ClubClassesSkeleton />
          ) : (
            <ClubClasses clubName={club.name} sessions={sessions} memberCounts={memberCounts} clubActive={club.isActive} />
          )
        ) : (
          <ClubMembers clubId={club.id} />
        )}
      </CoachSheet>

      <ClubSaveSheet open={editOpen} onOpenChange={setEditOpen} clubId={club.id} />
      <SessionSaveSheet open={sessionOpen} onOpenChange={setSessionOpen} clubId={club.id} />
      <AddClubStudentsSheet open={addStudentsOpen} onOpenChange={setAddStudentsOpen} clubId={club.id} clubGender={club.gender} />

      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-40 flex justify-center">
        {tab === "classes" ? (
          <div className="pointer-events-auto grid w-full max-w-md grid-cols-2 gap-3 px-4">
            <Button
              type="button"
              variant="brand"
              className="h-12 gap-2 rounded-full text-[13px] font-bold active:scale-95"
              onClick={() => setSessionOpen(true)}
              disabled={clubInactive}
            >
              <Plus data-icon="inline-start" aria-hidden="true" />
              کلاس جدید
            </Button>
            <Button
              variant="outline"
              className="h-12 gap-2 rounded-full text-[13px] font-bold active:scale-95"
              render={<Link href={`/coach/clubs/${club.id}/fee`} />}
              nativeButton={false}
            >
              <Wallet data-icon="inline-start" aria-hidden="true" />
              شهریه باشگاه
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="brand"
            aria-haspopup="dialog"
            className="pointer-events-auto h-12 gap-2 rounded-full px-5 text-[13px] font-bold active:scale-95"
            onClick={() => setAddStudentsOpen(true)}
            disabled={clubInactive}
          >
            <UserPlus data-icon="inline-start" aria-hidden="true" />
            افزودن هنرجو به باشگاه
          </Button>
        )}
      </div>

      <ClubDetailActions club={club} menuOpen={menuOpen} onMenuOpenChange={setMenuOpen} onEdit={() => setEditOpen(true)} />
    </main>
  );
}
