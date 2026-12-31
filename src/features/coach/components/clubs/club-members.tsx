"use client";

import { RotateCcw, Trash2, UserMinus, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { ErrorState } from "@/features/coach/components/error-state";
import { LoadMoreSentinel } from "@/features/coach/components/load-more-sentinel";
import { SectionEmpty } from "@/features/coach/components/section-empty";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { type StatusFilter, StatusFilterChips, statusFilterOptions } from "@/features/coach/components/status-filter-chips";
import { StudentRoster } from "@/features/coach/components/student-roster";
import { StudentRosterSkeleton } from "@/features/coach/components/student-roster-skeleton";
import { useChangeClubMemberStatus, useRemoveClubStudent } from "@/features/coach/hooks/use-club-mutations";
import { useClubMembersFeed } from "@/features/coach/hooks/use-clubs";
import type { ClubMemberRecord } from "@/features/coach/types";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { toJalaliDate } from "@/lib/jalali";
import { useSheetTarget } from "@/lib/use-sheet-target";

export function ClubMembers({ clubId, activeCount, inactiveCount }: { clubId: string; activeCount?: number; inactiveCount?: number }) {
  const router = useRouter();

  const [rosterFilter, setRosterFilter] = useState<StatusFilter>("active");
  const filter: boolean | undefined = rosterFilter === "all" ? undefined : rosterFilter === "active";

  const feed = useClubMembersFeed(clubId, filter);
  const changeStatus = useChangeClubMemberStatus(clubId);
  const removeMember = useRemoveClubStudent();

  const statusSheet = useSheetTarget<ClubMemberRecord>();
  const removeSheet = useSheetTarget<ClubMemberRecord>();
  const removeBlocked = removeMember.error instanceof ApiError && removeMember.error.status === 400;

  const members = feed.members;
  const totalCount = activeCount === undefined || inactiveCount === undefined ? undefined : activeCount + inactiveCount;
  const filterCount = rosterFilter === "active" ? activeCount : rosterFilter === "inactive" ? inactiveCount : totalCount;

  const openStatusConfirm = (member: ClubMemberRecord) => {
    changeStatus.reset();
    statusSheet.openWith(member);
  };

  const openRemoveConfirm = (member: ClubMemberRecord) => {
    removeMember.reset();
    removeSheet.openWith(member);
  };

  const applyStatusChange = async () => {
    if (!statusSheet.target) return;
    try {
      await changeStatus.trigger({ studentId: statusSheet.target.studentId, isActive: !statusSheet.target.isActive });
      toast.success(statusSheet.target.isActive ? "عضویت هنرجو غیرفعال شد" : "عضویت هنرجو فعال شد");
      statusSheet.setOpen(false);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
      else toast.error(apiErrorMessage(requestError));
    }
  };

  const applyRemove = async () => {
    if (!removeSheet.target) return;
    try {
      await removeMember.trigger({ clubId, studentId: removeSheet.target.studentId });
      toast.success("هنرجو از باشگاه حذف شد");
      removeSheet.setOpen(false);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
    }
  };

  const deactivateInstead = async () => {
    if (!removeSheet.target) return;
    try {
      await changeStatus.trigger({ studentId: removeSheet.target.studentId, isActive: false });
      toast.success("عضویت هنرجو غیرفعال شد");
      removeSheet.setOpen(false);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
      else toast.error(apiErrorMessage(requestError));
    }
  };

  const filterChips = (
    <StatusFilterChips
      label="فیلتر هنرجویان باشگاه"
      value={rosterFilter}
      onChange={setRosterFilter}
      options={statusFilterOptions({ active: activeCount, inactive: inactiveCount, all: totalCount })}
    />
  );

  return (
    <section>
      {feed.error ? (
        <ErrorState title="خواندن هنرجویان باشگاه انجام نشد" message={apiErrorMessage(feed.error)} onRetry={() => void feed.mutate()} />
      ) : feed.isLoading && members.length === 0 ? (
        <>
          {filterChips}
          <StudentRosterSkeleton className="mt-3" />
        </>
      ) : totalCount === 0 ? (
        <SectionEmpty icon={Users} title="هنوز هنرجویی به این باشگاه اضافه نشده" description="با دکمه افزودن هنرجو اولین عضو را ثبت کنید" />
      ) : (
        <>
          {filterChips}

          {members.length > 0 ? (
            <StudentRoster
              className="mt-3"
              entries={members.map((member) => ({
                studentId: member.studentId,
                name: member.student.fullName,
                subline: `عضویت از ${toJalaliDate(member.joinedAt)}`,
                href: `/coach/students/${member.studentId}?from=/coach/clubs/${clubId}`,
                badge:
                  rosterFilter === "all" ? (
                    <StatusBadge tone={member.isActive ? "success" : "neutral"}>{member.isActive ? "فعال" : "غیرفعال"}</StatusBadge>
                  ) : undefined,
                actions: [
                  {
                    icon: member.isActive ? UserMinus : RotateCcw,
                    label: member.isActive ? `غیرفعال کردن عضویت ${member.student.fullName}` : `فعال کردن عضویت ${member.student.fullName}`,
                    onClick: () => openStatusConfirm(member),
                    tone: "danger",
                  },
                  ...(member.isActive
                    ? [
                        {
                          icon: Trash2,
                          label: `حذف ${member.student.fullName} از باشگاه`,
                          onClick: () => openRemoveConfirm(member),
                          tone: "danger" as const,
                        },
                      ]
                    : []),
                ],
              }))}
            />
          ) : filterCount === 0 ? (
            <SectionEmpty
              className="mt-3"
              icon={Users}
              title={rosterFilter === "inactive" ? "هنرجوی غیرفعالی در این باشگاه نیست" : "هنرجوی فعالی در این باشگاه نیست"}
              description="فیلتر دیگری را انتخاب کنید"
            />
          ) : null}

          {feed.isValidating && feed.hasMore ? <Skeleton className="mt-2.5 h-16 w-full rounded-[var(--ui-control-radius)]" /> : null}

          <LoadMoreSentinel
            disabled={!feed.hasMore || feed.isValidating || Boolean(feed.error)}
            onLoadMore={() => void feed.setSize((current) => current + 1)}
          />
        </>
      )}

      <SheetFrame
        open={statusSheet.open}
        onOpenChange={statusSheet.setOpen}
        title={statusSheet.target?.isActive ? "غیرفعال کردن عضویت" : "فعال کردن عضویت"}
        description="تایید تغییر وضعیت عضویت"
      >
        <p className="rounded-[var(--ui-control-radius)] bg-muted p-3 type-body text-ink-muted">
          {statusSheet.target?.isActive
            ? `با غیرفعال کردن عضویت، ${statusSheet.target ? statusSheet.target.student.fullName : ""} در فهرست هنرجویان فعال باشگاه نمی آید. این کار قابل بازگشت است`
            : `با فعال کردن عضویت، ${statusSheet.target ? statusSheet.target.student.fullName : ""} دوباره در فهرست هنرجویان باشگاه قرار می گیرد`}
        </p>

        {changeStatus.error ? <p className="pt-2 type-caption font-bold text-danger">{apiErrorMessage(changeStatus.error)}</p> : null}

        <SheetActions onSecondary={() => statusSheet.setOpen(false)} secondaryDisabled={changeStatus.isMutating}>
          <Button
            variant={statusSheet.target?.isActive ? "destructive" : "brand"}
            className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
            onClick={() => void applyStatusChange()}
            loading={changeStatus.isMutating}
          >
            {changeStatus.isMutating ? "در حال ذخیره..." : statusSheet.target?.isActive ? "غیرفعال کردن" : "فعال کردن"}
          </Button>
        </SheetActions>
      </SheetFrame>

      <SheetFrame
        open={removeSheet.open}
        onOpenChange={removeSheet.setOpen}
        title="حذف از باشگاه"
        description={removeSheet.target?.student.fullName ?? ""}
      >
        <p className="rounded-(--ui-control-radius) bg-danger-soft/60 p-3 type-body text-ink-muted">
          با حذف، ثبت نام های این هنرجو در کلاس های این باشگاه هم پاک می شود. اگر سابقه شهریه یا حضور و غیاب در این باشگاه داشته باشد، عضویت
          حذف نمی شود و فقط می توان آن را غیرفعال کرد
        </p>

        {removeMember.error ? <p className="pt-2 type-caption font-bold text-danger">{apiErrorMessage(removeMember.error)}</p> : null}

        <SheetActions onSecondary={() => removeSheet.setOpen(false)} secondaryDisabled={removeMember.isMutating || changeStatus.isMutating}>
          {removeBlocked ? (
            <Button
              variant="destructive"
              className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
              onClick={() => void deactivateInstead()}
              loading={changeStatus.isMutating}
            >
              {changeStatus.isMutating ? "در حال ذخیره..." : "غیرفعال سازی عضویت"}
            </Button>
          ) : (
            <Button
              variant="destructive"
              className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
              onClick={() => void applyRemove()}
              loading={removeMember.isMutating}
            >
              {removeMember.isMutating ? "در حال حذف..." : "حذف از باشگاه"}
            </Button>
          )}
        </SheetActions>
      </SheetFrame>
    </section>
  );
}
