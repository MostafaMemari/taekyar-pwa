"use client";

import { RotateCcw, Trash2, UserMinus, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { Fragment, useState } from "react";
import { toast } from "@/components/ding-toaster";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { ErrorState } from "@/features/coach/components/error-state";
import { SectionEmpty } from "@/features/coach/components/section-empty";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { StatusFilterChips } from "@/features/coach/components/status-filter-chips";
import { StudentRow } from "@/features/coach/components/student-row";
import { useChangeClubMemberStatus, useRemoveClubStudent } from "@/features/coach/hooks/use-club-mutations";
import { useClubMembersFeed } from "@/features/coach/hooks/use-clubs";
import type { ClubMemberRecord } from "@/features/coach/types";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { toJalaliDate } from "@/lib/jalali";

export function ClubMembers({ clubId, activeCount }: { clubId: string; activeCount: number }) {
  const router = useRouter();

  const feed = useClubMembersFeed(clubId, undefined);
  const changeStatus = useChangeClubMemberStatus(clubId);
  const removeMember = useRemoveClubStudent();

  const [statusTarget, setStatusTarget] = useState<ClubMemberRecord | null>(null);
  const [removeTarget, setRemoveTarget] = useState<ClubMemberRecord | null>(null);
  const removeBlocked = removeMember.error instanceof ApiError && removeMember.error.status === 400;
  const [rosterFilter, setRosterFilter] = useState<"active" | "inactive" | "all">("active");

  const members = feed.members;
  const totalCount = feed.total;
  const inactiveCount = Math.max(totalCount - activeCount, 0);
  const visibleMembers = members.filter((member) =>
    rosterFilter === "all" ? true : rosterFilter === "active" ? member.isActive : !member.isActive,
  );
  const filterCount = rosterFilter === "all" ? totalCount : rosterFilter === "active" ? activeCount : inactiveCount;

  const openStatusConfirm = (member: ClubMemberRecord) => {
    changeStatus.reset();
    setStatusTarget(member);
  };

  const openRemoveConfirm = (member: ClubMemberRecord) => {
    removeMember.reset();
    setRemoveTarget(member);
  };

  const applyStatusChange = async () => {
    if (!statusTarget) return;
    try {
      await changeStatus.trigger({ studentId: statusTarget.studentId, isActive: !statusTarget.isActive });
      toast.success(statusTarget.isActive ? "عضویت هنرجو غیرفعال شد" : "عضویت هنرجو فعال شد");
      setStatusTarget(null);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
      else toast.error(apiErrorMessage(requestError));
    }
  };

  const applyRemove = async () => {
    if (!removeTarget) return;
    try {
      await removeMember.trigger({ clubId, studentId: removeTarget.studentId });
      toast.success("هنرجو از باشگاه حذف شد");
      setRemoveTarget(null);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
    }
  };

  const deactivateInstead = async () => {
    if (!removeTarget) return;
    try {
      await changeStatus.trigger({ studentId: removeTarget.studentId, isActive: false });
      toast.success("عضویت هنرجو غیرفعال شد");
      setRemoveTarget(null);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
      else toast.error(apiErrorMessage(requestError));
    }
  };

  return (
    <section>
      {feed.error ? (
        <ErrorState title="خواندن هنرجویان باشگاه انجام نشد" message={apiErrorMessage(feed.error)} onRetry={() => void feed.mutate()} />
      ) : feed.isLoading && members.length === 0 ? (
        <div className="flex flex-col gap-2">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-14 rounded-[var(--ui-control-radius)]" />
          ))}
        </div>
      ) : totalCount === 0 ? (
        <SectionEmpty icon={Users} title="هنوز هنرجویی به این باشگاه اضافه نشده" description="با دکمه افزودن هنرجو اولین عضو را ثبت کنید" />
      ) : (
        <>
          <StatusFilterChips
            label="فیلتر هنرجویان باشگاه"
            value={rosterFilter}
            onChange={(next) => setRosterFilter(next as "active" | "inactive" | "all")}
            options={[
              { value: "active", label: "فعال", count: activeCount },
              { value: "inactive", label: "غیرفعال", count: inactiveCount },
              { value: "all", label: "همه", count: totalCount },
            ]}
          />

          {visibleMembers.length > 0 ? (
            <Card className="mt-3 gap-0 px-4 py-1">
              {visibleMembers.map((member, index) => (
                <Fragment key={member.id}>
                  {index > 0 ? <Separator /> : null}
                  <StudentRow
                    name={member.student.fullName}
                    subline={`عضویت از ${toJalaliDate(member.joinedAt)}`}
                    href={`/coach/students/${member.studentId}?from=/coach/clubs/${clubId}`}
                    badge={
                      <StatusBadge tone={member.isActive ? "success" : "neutral"} className="shrink-0">
                        {member.isActive ? "فعال" : "غیرفعال"}
                      </StatusBadge>
                    }
                    actions={[
                      {
                        icon: member.isActive ? UserMinus : RotateCcw,
                        label: member.isActive
                          ? `غیرفعال کردن عضویت ${member.student.fullName}`
                          : `فعال کردن عضویت ${member.student.fullName}`,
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
                    ]}
                  />
                </Fragment>
              ))}
            </Card>
          ) : feed.hasMore && filterCount > 0 ? null : (
            <SectionEmpty
              className="mt-3"
              icon={Users}
              title={rosterFilter === "inactive" ? "هنرجوی غیرفعالی در این باشگاه نیست" : "هنرجوی فعالی در این باشگاه نیست"}
              description="فیلتر دیگری را انتخاب کنید"
            />
          )}

          {feed.hasMore && visibleMembers.length < filterCount ? (
            <Button
              type="button"
              variant="outline"
              className="mt-3 h-11 w-full rounded-(--ui-control-radius) type-caption font-bold"
              disabled={feed.isValidating}
              onClick={() => void feed.setSize(feed.size + 1)}
            >
              {feed.isValidating ? "در حال بارگذاری..." : "نمایش بیشتر"}
            </Button>
          ) : null}
        </>
      )}

      <SheetFrame
        open={statusTarget !== null}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
        title={statusTarget?.isActive ? "غیرفعال کردن عضویت" : "فعال کردن عضویت"}
        description="تایید تغییر وضعیت عضویت"
      >
        <p className="rounded-[var(--ui-control-radius)] bg-muted p-3 type-body text-ink-muted">
          {statusTarget?.isActive
            ? `با غیرفعال کردن عضویت، ${statusTarget ? statusTarget.student.fullName : ""} در فهرست هنرجویان فعال باشگاه نمی آید. این کار قابل بازگشت است`
            : `با فعال کردن عضویت، ${statusTarget ? statusTarget.student.fullName : ""} دوباره در فهرست هنرجویان باشگاه قرار می گیرد`}
        </p>

        {changeStatus.error ? <p className="pt-2 type-caption font-bold text-danger">{apiErrorMessage(changeStatus.error)}</p> : null}

        <SheetActions onSecondary={() => setStatusTarget(null)} secondaryDisabled={changeStatus.isMutating}>
          <Button
            variant={statusTarget?.isActive ? "destructive" : "brand"}
            className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
            onClick={() => void applyStatusChange()}
            loading={changeStatus.isMutating}
          >
            {changeStatus.isMutating ? "در حال ذخیره..." : statusTarget?.isActive ? "غیرفعال کردن" : "فعال کردن"}
          </Button>
        </SheetActions>
      </SheetFrame>

      <SheetFrame
        open={removeTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null);
        }}
        title="حذف از باشگاه"
        description={removeTarget?.student.fullName ?? ""}
      >
        <p className="rounded-(--ui-control-radius) bg-danger-soft/60 p-3 type-body text-ink-muted">
          با حذف، ثبت نام های این هنرجو در کلاس های این باشگاه هم پاک می شود. اگر سابقه شهریه یا حضور و غیاب در این باشگاه داشته باشد، عضویت
          حذف نمی شود و فقط می توان آن را غیرفعال کرد
        </p>

        {removeMember.error ? <p className="pt-2 type-caption font-bold text-danger">{apiErrorMessage(removeMember.error)}</p> : null}

        <SheetActions onSecondary={() => setRemoveTarget(null)} secondaryDisabled={removeMember.isMutating || changeStatus.isMutating}>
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
