"use client";

import { CalendarDays, ClipboardCheck, Clock, EllipsisVertical, Landmark, Plus, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { NotFoundScreen } from "@/components/shared/not-found-screen";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachPageHeader } from "@/features/coach/components/coach-page-header";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { ErrorState } from "@/features/coach/components/error-state";
import { LoadMoreSentinel } from "@/features/coach/components/load-more-sentinel";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { SectionEmpty } from "@/features/coach/components/section-empty";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { SessionSaveSheet } from "@/features/coach/components/sessions/session-save-sheet";
import { SessionTime } from "@/features/coach/components/sessions/session-time";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { type StatusFilter, StatusFilterChips, statusFilterOptions } from "@/features/coach/components/status-filter-chips";
import { StudentRoster } from "@/features/coach/components/student-roster";
import { StudentRosterSkeleton } from "@/features/coach/components/student-roster-skeleton";
import { useRemoveSessionStudent } from "@/features/coach/hooks/use-session-mutations";
import { useSession, useSessionStudentsFeed } from "@/features/coach/hooks/use-sessions";
import { weekDayLabels } from "@/features/coach/lib/coach-data";
import type { ClassSessionRecord } from "@/features/coach/types";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { toJalaliDate } from "@/lib/jalali";
import { useSheetTarget } from "@/lib/use-sheet-target";
import { AddClassStudentsSheet } from "./add-class-students-sheet";
import { SessionBand } from "./session-band";
import { SessionDetailActions } from "./session-detail-actions";
import { SessionDetailSkeleton } from "./session-detail-skeleton";

export function SessionDetailView({ sessionId }: { sessionId: string }) {
  const { data: session, error, mutate } = useSession(sessionId);

  if (error) {
    const missing = error instanceof ApiError && error.status === 404;

    return (
      <main className="px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <CoachPageHeader title="مشخصات کلاس" backHref="/coach/sessions" />
        {missing ? (
          <NotFoundScreen
            className="mt-4"
            title="این کلاس پیدا نشد"
            description="کلاسی با این نشانی در فهرست شما نیست. ممکن است حذف شده باشد"
            backHref="/coach/sessions"
            backLabel="بازگشت به کلاس ها"
          />
        ) : (
          <ErrorState className="mt-4" title="خواندن کلاس انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />
        )}
      </main>
    );
  }

  if (!session) return <SessionDetailSkeleton />;

  return <SessionDetailScreen session={session} />;
}

function SessionDetailScreen({ session }: { session: ClassSessionRecord }) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const removeSheet = useSheetTarget<{ studentId: string; name: string }>();
  const removeStudent = useRemoveSessionStudent(session.id);
  const clubName = session.club?.name ?? "باشگاه حذف شده";
  const sessionOperable = session.isActive && (session.club?.isActive ?? true);
  const [rosterFilter, setRosterFilter] = useState<StatusFilter>("active");
  const studentsFeed = useSessionStudentsFeed(session.id, rosterFilter === "all" ? undefined : rosterFilter === "active");
  const activeCount = session.activeStudentsCount;
  const inactiveCount = session.inactiveStudentsCount;
  const rosterTotal = session.studentsCount;
  const filterCount = rosterFilter === "all" ? rosterTotal : rosterFilter === "active" ? activeCount : inactiveCount;

  const applyRemove = async () => {
    if (!removeSheet.target) return;
    try {
      await removeStudent.trigger(removeSheet.target.studentId);
      removeSheet.setOpen(false);
      toast.success("هنرجو از کلاس حذف شد");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
      else toast.error(apiErrorMessage(requestError));
    }
  };

  return (
    <main>
      <SessionBand
        className={PAGE_ENTER}
        name={session.name}
        backHref="/coach/sessions"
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
        <Button
          variant="brand"
          className="h-11 w-full rounded-(--ui-control-radius) type-caption font-bold"
          render={<Link href={`/coach/sessions/${session.id}/attendance`} />}
          nativeButton={false}
          disabled={!sessionOperable}
        >
          <ClipboardCheck data-icon="inline-start" aria-hidden="true" />
          ثبت حضور و غیاب
        </Button>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 type-caption text-ink-subtle">
          <span className="inline-flex min-w-0 items-center gap-1">
            <Landmark className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{clubName}</span>
          </span>
          <span className="inline-flex min-w-0 items-center gap-1">
            <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{weekDayLabels(session.weekDays).join(" و ")}</span>
          </span>
          <span className="inline-flex min-w-0 items-center gap-1">
            <Clock className="size-3.5 shrink-0" aria-hidden="true" />
            <SessionTime start={session.startTime} end={session.endTime} />
          </span>
        </div>

        {!sessionOperable ? (
          <p className="rounded-[var(--ui-control-radius)] bg-muted/60 p-3 type-body text-ink-subtle">
            این کلاس غیرفعال است و امکان ثبت حضور و غیاب یا افزودن هنرجو وجود ندارد
          </p>
        ) : null}

        <section>
          <SectionHeading
            title="هنرجویان کلاس"
            action={
              <div className="flex items-center gap-2">
                {rosterTotal === undefined ? null : (
                  <StatusBadge>
                    <Users aria-hidden="true" />
                    {toPersianDigits(String(rosterTotal))} نفر
                  </StatusBadge>
                )}
                <Button
                  type="button"
                  variant="outline"
                  aria-haspopup="dialog"
                  aria-expanded={addOpen}
                  className="h-8 rounded-(--ui-control-radius) px-2.5 type-caption font-bold tap-target"
                  onClick={() => setAddOpen(true)}
                  disabled={!sessionOperable}
                >
                  <Plus data-icon="inline-start" aria-hidden="true" />
                  افزودن
                </Button>
              </div>
            }
          />

          {rosterTotal === 0 ? (
            <SectionEmpty
              icon={Users}
              title="هنوز هنرجویی در این کلاس ثبت نشده است"
              description={sessionOperable ? "با دکمه افزودن، هنرجو را به کلاس اضافه کنید" : undefined}
            />
          ) : (
            <>
              <StatusFilterChips
                label="فیلتر هنرجویان کلاس"
                value={rosterFilter}
                onChange={setRosterFilter}
                options={statusFilterOptions({ active: activeCount, inactive: inactiveCount, all: rosterTotal })}
              />

              {studentsFeed.error ? (
                <ErrorState
                  className="mt-3"
                  title="خواندن هنرجویان کلاس انجام نشد"
                  message={apiErrorMessage(studentsFeed.error)}
                  onRetry={() => void studentsFeed.mutate()}
                />
              ) : studentsFeed.isLoading && studentsFeed.members.length === 0 ? (
                <StudentRosterSkeleton className="mt-3" />
              ) : (
                <>
                  {studentsFeed.members.length > 0 ? (
                    <StudentRoster
                      className="mt-3"
                      entries={studentsFeed.members.map((member) => ({
                        studentId: member.studentId,
                        name: member.name,
                        subline: `عضویت از ${toJalaliDate(member.joinedAt)}`,
                        badge:
                          rosterFilter === "all" ? (
                            <StatusBadge tone={member.clubActive ? "success" : "neutral"}>
                              {member.clubActive ? "فعال" : "غیرفعال"}
                            </StatusBadge>
                          ) : undefined,
                        href: `/coach/students/${member.studentId}`,
                        actions: [
                          {
                            icon: Trash2,
                            label: `حذف ${member.name} از کلاس`,
                            tone: "danger",
                            onClick: () => {
                              removeStudent.reset();
                              removeSheet.openWith({ studentId: member.studentId, name: member.name });
                            },
                          },
                        ],
                      }))}
                    />
                  ) : filterCount === 0 ? (
                    <SectionEmpty
                      icon={Users}
                      className="mt-3"
                      title={
                        rosterFilter === "inactive"
                          ? "هیچ هنرجویی با عضویت غیرفعال در این کلاس نیست"
                          : "هنرجوی فعالی در این کلاس وجود ندارد"
                      }
                      description="فیلتر دیگری را انتخاب کنید"
                    />
                  ) : null}
                  {studentsFeed.isValidating && studentsFeed.hasMore ? (
                    <Skeleton className="mt-2.5 h-18 w-full rounded-(--ui-control-radius)" />
                  ) : null}

                  <LoadMoreSentinel
                    disabled={!studentsFeed.hasMore || studentsFeed.isValidating || Boolean(studentsFeed.error)}
                    onLoadMore={() => void studentsFeed.setSize((current) => current + 1)}
                  />
                </>
              )}
            </>
          )}
        </section>
      </CoachSheet>

      <SessionDetailActions session={session} menuOpen={menuOpen} onMenuOpenChange={setMenuOpen} onEdit={() => setEditOpen(true)} />

      <AddClassStudentsSheet
        open={addOpen}
        onOpenChange={setAddOpen}
        sessionId={session.id}
        clubId={session.clubId}
        clubGender={session.club?.gender}
      />

      <SessionSaveSheet open={editOpen} onOpenChange={setEditOpen} sessionId={session.id} />

      <SheetFrame
        open={removeSheet.open}
        onOpenChange={removeSheet.setOpen}
        title="حذف از کلاس"
        description={removeSheet.target?.name ?? ""}
      >
        <p className="rounded-(--ui-control-radius) bg-danger-soft/60 p-3 type-body text-ink-muted">
          این هنرجو از این کلاس حذف می شود و سابقه حضور و غیاب او در کلاس حفظ می شود. بعدا می توانید دوباره به همین کلاس اضافه اش کنید
        </p>

        {removeStudent.error ? <p className="pt-2 type-caption font-bold text-danger">{apiErrorMessage(removeStudent.error)}</p> : null}

        <SheetActions onSecondary={() => removeSheet.setOpen(false)} secondaryDisabled={removeStudent.isMutating}>
          <Button
            variant="destructive"
            className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
            onClick={() => void applyRemove()}
            loading={removeStudent.isMutating}
          >
            {removeStudent.isMutating ? "در حال حذف..." : "حذف از کلاس"}
          </Button>
        </SheetActions>
      </SheetFrame>
    </main>
  );
}
