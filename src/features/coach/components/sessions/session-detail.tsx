"use client";

import { ClipboardCheck, ClipboardList, EllipsisVertical, Plus, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { NotFoundScreen } from "@/components/shared/not-found-screen";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachPageHeader } from "@/features/coach/components/coach-page-header";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { ErrorState } from "@/features/coach/components/error-state";
import { SectionEmpty } from "@/features/coach/components/section-empty";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { SessionSaveSheet } from "@/features/coach/components/sessions/session-save-sheet";
import { StatusBadge } from "@/features/coach/components/status-badge";
import {
  matchesStatusFilter,
  type StatusFilter,
  StatusFilterChips,
  statusFilterOptions,
} from "@/features/coach/components/status-filter-chips";
import { StudentRoster } from "@/features/coach/components/student-roster";
import { useRemoveSessionStudent } from "@/features/coach/hooks/use-session-mutations";
import { useSession, useSessionStudentsFeed } from "@/features/coach/hooks/use-sessions";
import type { ClassSessionRecord } from "@/features/coach/types";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { toJalaliDate } from "@/lib/jalali";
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
  const [removeTarget, setRemoveTarget] = useState<{ studentId: string; name: string } | null>(null);
  const removeStudent = useRemoveSessionStudent(session.id);
  const clubName = session.club?.name ?? "باشگاه حذف شده";
  const sessionOperable = session.isActive && (session.club?.isActive ?? true);
  const studentsFeed = useSessionStudentsFeed(session.id);
  const [rosterFilter, setRosterFilter] = useState<StatusFilter>("active");
  const activeCount = session.activeStudentsCount;
  const inactiveCount = session.inactiveStudentsCount;
  const rosterTotal = session.studentsCount ?? studentsFeed.total;
  const visibleStudents = studentsFeed.members.filter((member) => matchesStatusFilter(member.clubActive, rosterFilter));
  const filterCount = rosterFilter === "all" ? rosterTotal : rosterFilter === "active" ? activeCount : inactiveCount;

  const applyRemove = async () => {
    if (!removeTarget) return;
    try {
      await removeStudent.trigger(removeTarget.studentId);
      setRemoveTarget(null);
      toast.success("هنرجو از کلاس حذف شد");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
      else toast.error(apiErrorMessage(requestError));
    }
  };

  return (
    <main className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:duration-300">
      <SessionBand
        name={session.name}
        clubName={clubName}
        weekDays={session.weekDays}
        start={session.startTime}
        end={session.endTime}
        backHref="/coach/sessions"
        chip={session.isActive ? "فعال" : "غیرفعال"}
        action={
          <Button
            variant="ghost"
            size="icon"
            aria-label="عملیات بیشتر"
            className="size-11 band-control text-white"
            onClick={() => setMenuOpen(true)}
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        }
      />

      <CoachSheet className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="brand"
            className="h-11 rounded-(--ui-control-radius) type-caption font-bold"
            render={<Link href={`/coach/sessions/${session.id}/attendance`} />}
            nativeButton={false}
            disabled={!sessionOperable}
          >
            <ClipboardCheck data-icon="inline-start" aria-hidden="true" />
            ثبت حضور و غیاب
          </Button>
          <Button
            variant="outline"
            className="h-11 rounded-(--ui-control-radius) type-caption font-bold"
            render={<Link href={`/coach/sessions/${session.id}/report`} />}
            nativeButton={false}
          >
            <ClipboardList data-icon="inline-start" aria-hidden="true" />
            گزارش جلسه
          </Button>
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
                  className="h-8 rounded-(--ui-control-radius) px-2.5 type-caption font-bold"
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
              description="با دکمه افزودن، هنرجو را به کلاس اضافه کنید"
            />
          ) : (
            <>
              <StatusFilterChips
                label="فیلتر هنرجویان کلاس"
                value={rosterFilter}
                onChange={setRosterFilter}
                options={statusFilterOptions({ active: activeCount, inactive: inactiveCount, all: rosterTotal })}
              />

              {studentsFeed.isLoading && studentsFeed.members.length === 0 ? (
                <Card className="mt-3 gap-0 px-4 py-1">
                  {[0, 1, 2].map((index) => (
                    <Skeleton key={index} className="h-14 my-1 rounded-[var(--ui-control-radius)]" />
                  ))}
                </Card>
              ) : (
                <>
                  {visibleStudents.length > 0 ? (
                    <StudentRoster
                      className="mt-3"
                      entries={visibleStudents.map((member) => ({
                        studentId: member.studentId,
                        name: member.name,
                        subline: `عضویت از ${toJalaliDate(member.joinedAt)}`,
                        badge: (
                          <StatusBadge tone={member.clubActive ? "success" : "neutral"} className="shrink-0">
                            {member.clubActive ? "فعال" : "غیرفعال"}
                          </StatusBadge>
                        ),
                        href: `/coach/students/${member.studentId}`,
                        actions: [
                          {
                            icon: Trash2,
                            label: `حذف ${member.name} از کلاس`,
                            tone: "danger",
                            onClick: () => {
                              removeStudent.reset();
                              setRemoveTarget({ studentId: member.studentId, name: member.name });
                            },
                          },
                        ],
                      }))}
                    />
                  ) : studentsFeed.hasMore && (filterCount === undefined || filterCount > 0) ? null : (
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
                  )}
                  {studentsFeed.hasMore && (filterCount === undefined || visibleStudents.length < filterCount) ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="mt-3 h-11 w-full rounded-(--ui-control-radius) type-caption font-bold"
                      disabled={studentsFeed.isValidating}
                      onClick={() => void studentsFeed.setSize(studentsFeed.size + 1)}
                    >
                      {studentsFeed.isValidating ? "در حال بارگذاری..." : "نمایش بیشتر"}
                    </Button>
                  ) : null}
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
        existingStudentIds={session.studentIds ?? []}
      />

      <SessionSaveSheet open={editOpen} onOpenChange={setEditOpen} sessionId={session.id} />

      <SheetFrame
        open={removeTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null);
        }}
        title="حذف از کلاس"
        description={removeTarget?.name ?? ""}
      >
        <p className="rounded-(--ui-control-radius) bg-danger-soft/60 p-3 type-body text-ink-muted">
          این هنرجو از این کلاس حذف می شود و سابقه حضور و غیاب او در کلاس حفظ می شود. بعداً می توانید دوباره به همین کلاس اضافه اش کنید
        </p>

        {removeStudent.error ? <p className="pt-2 type-caption font-bold text-danger">{apiErrorMessage(removeStudent.error)}</p> : null}

        <SheetActions onSecondary={() => setRemoveTarget(null)} secondaryDisabled={removeStudent.isMutating}>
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
