"use client";

import { Bell, Camera, Check, Info, type LucideIcon, Medal, ShieldCheck, Trophy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { LoadingDots } from "@/components/shared/loading-dots";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachPageHeader } from "@/features/coach/components/coach-page-header";
import { ErrorState } from "@/features/coach/components/error-state";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { RouteEmpty } from "@/features/coach/components/route-empty";
import { useMarkAllNotificationsRead, useMarkNotificationRead } from "@/features/coach/hooks/use-notification-mutations";
import { useNotifications } from "@/features/coach/hooks/use-notifications";
import type { NotificationRecord, NotificationType } from "@/features/coach/types";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { toJalaliDate } from "@/lib/jalali";
import { cn } from "@/lib/utils";

const NOTIFICATION_META: Record<NotificationType, { icon: LucideIcon; box: string; bar: string }> = {
  INSURANCE_EXPIRING: { icon: ShieldCheck, box: "bg-warning-soft text-warning", bar: "bg-warning" },
  PHOTO_EXPIRING: { icon: Camera, box: "bg-info-soft text-info", bar: "bg-info" },
  BELT_UPGRADE_DUE: { icon: Medal, box: "bg-brand-50 text-accent-ink", bar: "bg-brand-600" },
  BELT_PROMOTION: { icon: Trophy, box: "bg-success-soft text-success", bar: "bg-success" },
  GENERAL: { icon: Info, box: "bg-muted text-ink-muted", bar: "bg-ink-faint" },
};

const FILTERS: { value: "all" | "unread" | NotificationType; label: string }[] = [
  { value: "all", label: "همه" },
  { value: "unread", label: "خوانده نشده" },
  { value: "INSURANCE_EXPIRING", label: "بیمه ورزشی" },
  { value: "PHOTO_EXPIRING", label: "عکس پرونده" },
  { value: "BELT_UPGRADE_DUE", label: "ارتقاء کمربند" },
  { value: "BELT_PROMOTION", label: "تبریک ارتقاء" },
  { value: "GENERAL", label: "عمومی" },
];

const relativeFormatter = new Intl.RelativeTimeFormat("fa", { numeric: "auto" });

function relativeTime(iso: string) {
  const minutes = Math.round((new Date(iso).getTime() - Date.now()) / 60_000);
  if (Math.abs(minutes) < 60) return relativeFormatter.format(minutes, "minute");

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return relativeFormatter.format(hours, "hour");

  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) return relativeFormatter.format(days, "day");

  return toJalaliDate(iso);
}

function NotificationCard({ notification, onMarkRead }: { notification: NotificationRecord; onMarkRead: (id: string) => void }) {
  const meta = NOTIFICATION_META[notification.type];
  const Icon = meta.icon;

  return (
    <Card className={cn("relative flex-row items-start gap-3 px-3.5 py-3.5", notification.isRead && "opacity-80")}>
      {notification.isRead ? null : <span className={cn("absolute inset-y-3 end-0 w-1 rounded-full", meta.bar)} aria-hidden="true" />}

      <span className={cn("grid size-9 shrink-0 place-items-center rounded-[var(--ui-control-radius)]", meta.box)}>
        <Icon className="size-[18px]" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1 pe-2">
        <div className="flex items-center gap-2">
          <b className="truncate type-body-strong text-ink">{notification.title}</b>
          {notification.isRead ? null : <span className="size-2 shrink-0 rounded-full bg-brand-600" aria-hidden="true" />}
        </div>
        <p className="mt-1 type-body text-ink-subtle">{notification.body}</p>
        <p className="mt-1.5 type-caption text-ink-subtle">{relativeTime(notification.sentAt)}</p>
      </div>

      {notification.isRead ? null : (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 rounded-[var(--ui-badge-radius)] text-ink-subtle hover:bg-brand-50 hover:text-accent-ink tap-target"
          aria-label={`علامت گذاری ${notification.title} به عنوان خوانده شده`}
          onClick={() => onMarkRead(notification.id)}
        >
          <Check className="size-4" aria-hidden="true" />
        </Button>
      )}
    </Card>
  );
}

export function NotificationsScreen() {
  const router = useRouter();
  const { data, error, isLoading, mutate } = useNotifications();
  const markAll = useMarkAllNotificationsRead();
  const markRead = useMarkNotificationRead();
  const [filter, setFilter] = useState<"all" | "unread" | NotificationType>("all");

  const notifications = data ?? [];
  const unreadCount = notifications.filter((notification) => !notification.isRead).length;
  const visible = notifications.filter((notification) => {
    if (filter === "all") return true;
    if (filter === "unread") return !notification.isRead;
    return notification.type === filter;
  });

  const markAllRead = async () => {
    try {
      await markAll.trigger();
      toast.success("همه اعلان ها خوانده شدند");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
    }
  };

  return (
    <main className="min-h-dvh px-4 pb-44 pt-[max(1rem,env(safe-area-inset-top))]">
      <div className={PAGE_ENTER}>
        <CoachPageHeader
          title="اعلان ها"
          backHref="/coach/profile"
          action={
            <Button
              variant="ghost"
              size="icon"
              aria-label="علامت گذاری همه به عنوان خوانده شده"
              title="علامت گذاری همه به عنوان خوانده شده"
              className="size-11 rounded-(--ui-control-radius) text-ink-body"
              onClick={() => void markAllRead()}
              disabled={!unreadCount || markAll.isMutating}
            >
              {markAll.isMutating ? <LoadingDots /> : <Check aria-hidden="true" />}
            </Button>
          }
        />

        <div className="mt-4 flex flex-wrap gap-x-2 gap-y-3">
          {FILTERS.map((option) => (
            <Button
              bare
              key={option.value}
              type="button"
              aria-pressed={filter === option.value}
              onClick={() => setFilter(option.value)}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-(--ui-badge-radius) border px-3 type-caption font-bold transition-colors tap-target",
                filter === option.value
                  ? "border-transparent [background-image:var(--ui-brand-bg)] text-(--ui-brand-ink)"
                  : "border-[var(--line-2)] bg-card text-ink-muted hover:text-ink",
              )}
            >
              {option.label}
              {option.value === "unread" && unreadCount > 0 ? (
                <span
                  className={cn(
                    "grid min-w-[18px] place-items-center rounded-full px-1 type-micro leading-[18px] tabular-nums",
                    filter === "unread" ? "bg-white text-(--ui-brand-deep)" : "bg-brand-50 text-accent-ink",
                  )}
                >
                  {toPersianDigits(String(unreadCount))}
                </span>
              ) : null}
            </Button>
          ))}
        </div>

        {markAll.error ? <p className="mt-3 type-caption font-bold text-danger">{apiErrorMessage(markAll.error)}</p> : null}
        {markRead.error ? <p className="mt-3 type-caption font-bold text-danger">{apiErrorMessage(markRead.error)}</p> : null}

        {error ? (
          <ErrorState className="mt-4" title="خواندن اعلان ها انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />
        ) : isLoading && !data ? (
          <div className="mt-4 flex flex-col gap-2.5">
            {[0, 1, 2].map((index) => (
              <Card key={index} className="flex-row items-start gap-3 px-3.5 py-3.5" aria-hidden="true">
                <Skeleton className="size-9 shrink-0 rounded-[var(--ui-control-radius)]" />
                <div className="min-w-0 flex-1 pe-2">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-3.5 w-1/2" />
                    <Skeleton className="size-2 shrink-0 rounded-full" />
                  </div>
                  <Skeleton className="mt-1.5 h-3 w-full" />
                  <Skeleton className="mt-1.5 h-2.5 w-20" />
                </div>
                <Skeleton className="size-8 shrink-0 rounded-[var(--ui-badge-radius)]" />
              </Card>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <RouteEmpty
            icon={Bell}
            title={
              filter === "all" ? "هنوز اعلانی دریافت نشده" : filter === "unread" ? "همه اعلان ها خوانده شده اند" : "اعلانی در این دسته نیست"
            }
            description={filter === "all" ? "اعلان های بیمه، عکس پرونده و کمربند اینجا می آیند" : "فیلتر دیگری را امتحان کنید"}
          />
        ) : (
          <div className="mt-4 flex flex-col gap-2.5">
            {visible.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                onMarkRead={(id) => {
                  if (!markRead.isMutating) void markRead.trigger(id);
                }}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
