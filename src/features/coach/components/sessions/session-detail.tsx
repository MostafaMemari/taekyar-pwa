"use client";

import { ClipboardCheck, ClipboardList, EllipsisVertical, Plus, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "@/components/ding-toaster";
import { NotFoundScreen } from "@/components/shared/not-found-screen";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CoachPageHeader } from "@/features/coach/components/coach-page-header";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { ErrorState } from "@/features/coach/components/error-state";
import { SectionEmpty } from "@/features/coach/components/section-empty";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { SessionSaveSheet } from "@/features/coach/components/sessions/session-save-sheet";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { useRemoveSessionStudent } from "@/features/coach/hooks/use-session-mutations";
import { useSession, useSessionStudentsFeed } from "@/features/coach/hooks/use-sessions";
import type { ClassSessionRecord } from "@/features/coach/lib/session-api";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { toJalaliDate } from "@/lib/jalali";
import { AddClassStudentsSheet } from "./add-class-students-sheet";
import { SessionBand } from "./session-band";
import { SessionDetailActions } from "./session-detail-actions";
import { SessionDetailSkeleton } from "./session-detail-skeleton";
import { SessionRoster } from "./session-roster";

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
  // An inactive class (or one in an inactive club) records nothing.
  const sessionOperable = session.isActive && (session.club?.isActive ?? true);
  const members = (session.students ?? []).map((membership) => ({
    studentId: membership.studentId,
    name: membership.student.fullName,
    clubActive: membership.student.clubMemberships?.[0]?.isActive ?? true,
  }));
  const studentsFeed = useSessionStudentsFeed(session.id);
  const [rosterFilter, setRosterFilter] = useState<"active" | "inactive" | "all">("active");
  const activeCount = members.filter((member) => member.clubActive).length;
  const inactiveCount = members.length - activeCount;
  const rosterTotal = rosterFilter === "all" ? members.length : rosterFilter === "active" ? activeCount : inactiveCount;
  const visibleStudents = studentsFeed.members.filter((member) =>
    rosterFilter === "all" ? true : rosterFilter === "active" ? member.clubActive : !member.clubActive,
  );

  // Filtered views must not hide rows that sit on unloaded pages, so the feed drains to the end.
  useEffect(() => {
    if (rosterFilter !== "all" && studentsFeed.hasMore && !studentsFeed.isValidating) void studentsFeed.setSize(studentsFeed.size + 1);
  }, [rosterFilter, studentsFeed.hasMore, studentsFeed.isValidating, studentsFeed.size, studentsFeed.setSize]);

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
            className="size-11 rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"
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
            className="h-11 rounded-xl text-[12px] font-semibold"
            render={<Link href={`/coach/sessions/${session.id}/attendance`} />}
            nativeButton={false}
            disabled={!sessionOperable}
          >
            <ClipboardCheck data-icon="inline-start" aria-hidden="true" />
            ثبت حضور و غیاب
          </Button>
          <Button
            variant="outline"
            className="h-11 rounded-xl text-[12px] font-semibold"
            render={<Link href={`/coach/sessions/${session.id}/report`} />}
            nativeButton={false}
          >
            <ClipboardList data-icon="inline-start" aria-hidden="true" />
            گزارش جلسه
          </Button>
        </div>

        {!sessionOperable ? (
          <p className="rounded-xl bg-muted/60 p-3 text-[12px] font-semibold leading-5 text-ink-subtle">
            این کلاس غیرفعال است و امکان ثبت حضور و غیاب یا افزودن هنرجو وجود ندارد
          </p>
        ) : null}

        <section>
          <SectionHeading
            title="هنرجویان کلاس"
            action={
              <div className="flex items-center gap-2">
                <StatusBadge>
                  <Users aria-hidden="true" />
                  {toPersianDigits(String(rosterTotal))} نفر
                </StatusBadge>
                <Button
                  type="button"
                  variant="outline"
                  className="h-8 rounded-lg px-2.5 text-[12px] font-bold"
                  onClick={() => setAddOpen(true)}
                  disabled={!sessionOperable}
                >
                  <Plus data-icon="inline-start" aria-hidden="true" />
                  افزودن
                </Button>
              </div>
            }
          />

          {members.length === 0 ? (
            <SectionEmpty
              icon={Users}
              title="هنوز هنرجویی در این کلاس ثبت نشده است"
              description="با دکمه افزودن، هنرجو را به کلاس اضافه کنید"
            />
          ) : (
            <>
              <ToggleGroup
                aria-label="فیلتر هنرجویان کلاس"
                value={[rosterFilter]}
                onValueChange={(next) => {
                  const selected = next[0];
                  if (selected) setRosterFilter(selected as "active" | "inactive" | "all");
                }}
                variant="segmented"
                spacing={1}
                className="w-full rounded-full bg-muted p-1"
              >
                {[
                  { value: "active", label: "فعال" },
                  { value: "inactive", label: "غیرفعال" },
                  { value: "all", label: "همه" },
                ].map((option) => (
                  <ToggleGroupItem key={option.value} value={option.value} className="h-9 flex-1 rounded-full text-[12px] font-bold">
                    {option.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>

              {studentsFeed.isLoading && studentsFeed.members.length === 0 ? (
                <Card className="mt-3 gap-0 px-4 py-1">
                  {[0, 1, 2].map((index) => (
                    <Skeleton key={index} className="h-14 my-1 rounded-xl" />
                  ))}
                </Card>
              ) : visibleStudents.length === 0 ? (
                <SectionEmpty
                  icon={Users}
                  className="mt-3"
                  title={
                    rosterFilter === "inactive" ? "هیچ هنرجویی با عضویت غیرفعال در این کلاس نیست" : "هنرجوی فعالی در این کلاس وجود ندارد"
                  }
                  description="فیلتر دیگری را انتخاب کنید"
                />
              ) : (
                <>
                  <SessionRoster
                    className="mt-3"
                    entries={visibleStudents.map((member) => ({
                      studentId: member.studentId,
                      name: member.name,
                      subline: member.clubActive ? `عضویت از ${toJalaliDate(member.joinedAt)}` : "عضویت باشگاه غیرفعال است",
                    }))}
                    linkStudents
                    onRemove={(entry) => {
                      removeStudent.reset();
                      setRemoveTarget(entry);
                    }}
                  />
                  {studentsFeed.hasMore ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="mt-3 h-11 w-full rounded-xl text-[12px] font-bold"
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
        existingStudentIds={members.map((member) => member.studentId)}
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
        <p className="rounded-xl bg-danger-soft/60 p-3 text-[12px] leading-5 text-ink-muted">
          این هنرجو از این کلاس حذف می شود و سابقه حضور و غیاب او در کلاس حفظ می شود. بعداً می توانید دوباره به همین کلاس اضافه اش کنید
        </p>

        {removeStudent.error ? (
          <p className="pt-2 text-[12px] font-bold leading-5 text-danger">{apiErrorMessage(removeStudent.error)}</p>
        ) : null}

        <SheetActions onSecondary={() => setRemoveTarget(null)} secondaryDisabled={removeStudent.isMutating}>
          <Button
            variant="destructive"
            className="h-11 flex-[2] rounded-xl text-[12px] font-bold"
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
