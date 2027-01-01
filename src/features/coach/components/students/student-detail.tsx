"use client";

import { EllipsisVertical, UserRound } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { parseAsStringEnum, useQueryState } from "nuqs";
import { useEffect, useState } from "react";
import { NotFoundScreen } from "@/components/shared/not-found-screen";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CoachPageHeader } from "@/features/coach/components/coach-page-header";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { ErrorState } from "@/features/coach/components/error-state";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { useStudentAttendanceFeed, useStudentAttendanceSummary } from "@/features/coach/hooks/use-attendance";
import { useStudentClubs } from "@/features/coach/hooks/use-clubs";
import { useStudent } from "@/features/coach/hooks/use-student";
import { beltKeyOf } from "@/features/coach/lib/students-options";
import type { StudentAttendance } from "@/features/coach/types";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { StudentBand } from "./student-band";
import { StudentDetailActions } from "./student-detail-actions";
import { StudentDetailSkeleton } from "./student-detail-skeleton";
import { StudentFeePanel } from "./student-fee-panel";
import { StudentInfoPanel } from "./student-info-panel";
import { StudentMembershipsPanel } from "./student-memberships-panel";
import { StudentSpecsPanel } from "./student-specs-panel";

const STUDENT_DETAIL_TABS = ["info", "clubs", "fee", "specs"];

const TAB_LABELS: Record<(typeof STUDENT_DETAIL_TABS)[number], string> = {
  info: "اطلاعات",
  clubs: "عضویت ها",
  fee: "شهریه",
  specs: "مشخصات",
};

export function StudentDetail({ studentId }: { studentId: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [tab, setTab] = useQueryState("tab", parseAsStringEnum(STUDENT_DETAIL_TABS).withDefault("info"));
  const [visitedTabs, setVisitedTabs] = useState<Set<(typeof STUDENT_DETAIL_TABS)[number]>>(() => new Set([tab]));

  useEffect(() => {
    setVisitedTabs((current) => (current.has(tab) ? current : new Set(current).add(tab)));
  }, [tab]);

  const infoMounted = tab === "info" || visitedTabs.has("info");
  const clubsMounted = tab === "clubs" || visitedTabs.has("clubs");
  const feeMounted = tab === "fee" || visitedTabs.has("fee");
  const specsMounted = tab === "specs" || visitedTabs.has("specs");

  const student = useStudent(studentId);
  const attendanceSummary = useStudentAttendanceSummary(infoMounted ? studentId : "");
  const attendanceFeed = useStudentAttendanceFeed(infoMounted ? studentId : "");
  const attendanceRecords = attendanceFeed.data?.flatMap((page) => page.data);
  const attendance: StudentAttendance | undefined =
    attendanceSummary.data && attendanceRecords ? { counts: attendanceSummary.data, records: attendanceRecords } : undefined;
  const attendanceError = attendanceSummary.error ?? attendanceFeed.error;
  const retryAttendance = () => {
    void attendanceSummary.mutate();
    void attendanceFeed.mutate();
  };
  const clubs = useStudentClubs(clubsMounted || feeMounted ? studentId : "");
  const from = useSearchParams().get("from");
  const backHref = from?.startsWith("/coach/") ? from : "/coach/students";

  if (student.error) {
    const missing = student.error instanceof ApiError && student.error.status === 404;

    return (
      <main className="px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <CoachPageHeader title="پرونده هنرجو" backHref="/coach/students" />
        {missing ? (
          <NotFoundScreen
            className="mt-4"
            title="این هنرجو پیدا نشد"
            description="پرونده ای با این نشانی در فهرست هنرجویان شما نیست. ممکن است حذف شده باشد یا متعلق به مربی دیگری باشد"
            backHref="/coach/students"
            backLabel="بازگشت به هنرجویان"
          />
        ) : (
          <ErrorState
            className="mt-4"
            title="خواندن پرونده هنرجو انجام نشد"
            message={apiErrorMessage(student.error)}
            onRetry={() => void student.mutate()}
          />
        )}
      </main>
    );
  }

  if (!student.data) return <StudentDetailSkeleton tab={tab} />;

  const profile = student.data;
  const belt = profile.currentBelt ? beltKeyOf(profile.currentBelt.belt.name) : null;
  const clubName = clubs.data ? (clubs.data[0]?.club.name ?? null) : undefined;

  return (
    <main>
      <StudentBand
        className={PAGE_ENTER}
        fullName={profile.fullName}
        belt={belt}
        imageKey={profile.imageKey}
        clubName={clubName}
        backHref={backHref}
        meta={
          <span className="meta-glass">
            <UserRound className="size-3.5 shrink-0" aria-hidden="true" />
            {profile.userId ? "دارای حساب کاربری" : "بدون حساب کاربری"}
          </span>
        }
        action={
          <Button
            variant="ghost"
            size="icon"
            aria-label="عملیات بیشتر"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            className="size-11 band-control text-white"
            onClick={() => setMenuOpen(true)}
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        }
      />

      <CoachSheet className={`flex flex-col gap-4 ${PAGE_ENTER}`}>
        <ToggleGroup
          aria-label="بخش های پرونده هنرجو"
          value={[tab]}
          onValueChange={(next) => {
            const selected = next[0] as (typeof STUDENT_DETAIL_TABS)[number] | undefined;
            if (selected) setTab(selected);
          }}
          variant="segmented"
          spacing={1}
          className="w-full bg-muted p-1"
        >
          {STUDENT_DETAIL_TABS.map((value) => (
            <ToggleGroupItem key={value} value={value} className="h-9 flex-1 px-1 type-caption font-bold">
              {TAB_LABELS[value]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        {infoMounted ? (
          <div className={tab === "info" ? "" : "hidden"}>
            <StudentInfoPanel
              student={profile}
              attendance={attendance}
              attendanceError={attendanceError}
              onAttendanceRetry={retryAttendance}
            />
          </div>
        ) : null}

        {clubsMounted ? (
          <div className={tab === "clubs" ? "" : "hidden"}>
            {clubs.error ? (
              <ErrorState title="خواندن عضویت ها انجام نشد" message={apiErrorMessage(clubs.error)} onRetry={() => void clubs.mutate()} />
            ) : (
              <StudentMembershipsPanel
                studentId={studentId}
                studentName={profile.fullName}
                memberships={clubs.data ?? []}
                isLoading={!clubs.data}
              />
            )}
          </div>
        ) : null}

        {feeMounted ? (
          <div className={tab === "fee" ? "" : "hidden"}>
            {clubs.error ? (
              <ErrorState title="خواندن شهریه انجام نشد" message={apiErrorMessage(clubs.error)} onRetry={() => void clubs.mutate()} />
            ) : (
              <StudentFeePanel studentId={studentId} memberships={clubs.data ?? []} isLoading={!clubs.data} />
            )}
          </div>
        ) : null}

        {specsMounted ? (
          <div className={tab === "specs" ? "" : "hidden"}>
            <StudentSpecsPanel student={profile} />
          </div>
        ) : null}

        <StudentDetailActions studentId={studentId} fullName={profile.fullName} menuOpen={menuOpen} onMenuOpenChange={setMenuOpen} />
      </CoachSheet>
    </main>
  );
}
