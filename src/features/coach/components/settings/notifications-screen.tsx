"use client";

import { Bell, Camera, Check, Info, Loader2, type LucideIcon, Medal, ShieldCheck, Trophy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachPageHeader } from "@/features/coach/components/coach-page-header";
import { ErrorState } from "@/features/coach/components/error-state";
import { useMarkAllNotificationsRead, useMarkNotificationRead } from "@/features/coach/hooks/use-notification-mutations";
import { useNotifications } from "@/features/coach/hooks/use-notifications";
import type { NotificationRecord, NotificationType } from "@/features/coach/lib/notification-api";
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
          <b className="truncate text-[13px] font-extrabold text-ink">{notification.title}</b>
          {notification.isRead ? null : <span className="size-2 shrink-0 rounded-full bg-brand-600" aria-hidden="true" />}
        </div>
        <p className="mt-1 text-[12px] leading-5 text-ink-subtle">{notification.body}</p>
        <p className="mt-1.5 text-[12px] font-semibold text-ink-subtle">{relativeTime(notification.sentAt)}</p>
      </div>

      {notification.isRead ? null : (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 rounded-[var(--ui-badge-radius)] text-ink-subtle hover:bg-brand-50 hover:text-accent-ink"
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
    <main className="min-h-dvh px-4 pb-44 pt-[max(1rem,env(safe-area-inset-top))] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:duration-300">
      <CoachPageHeader
        title="اعلان ها"
        backHref="/coach/profile"
        action={
          <Button
            variant="ghost"
            size="icon"
            aria-label="علامت گذاری همه به عنوان خوانده شده"
            title="علامت گذاری همه به عنوان خوانده شده"
            className="size-10 rounded-(--ui-control-radius) text-ink-body"
            onClick={() => void markAllRead()}
            disabled={!unreadCount || markAll.isMutating}
          >
            {markAll.isMutating ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Check aria-hidden="true" />}
          </Button>
        }
      />

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
            className={cn(
              "flex items-center gap-1.5 rounded-(--ui-badge-radius) border px-3 py-1.5 text-[12px] font-bold transition-colors",
              filter === option.value
                ? "border-transparent bg-brand-600 text-white"
                : "border-[var(--line-2)] bg-card text-ink-muted hover:text-ink",
            )}
          >
            {option.label}
            {option.value === "unread" && unreadCount > 0 ? (
              <span
                className={cn(
                  "grid min-w-[18px] place-items-center rounded-full px-1 text-[10px] font-bold leading-[18px] tabular-nums",
                  filter === "unread" ? "bg-white/25 text-white" : "bg-brand-50 text-accent-ink",
                )}
              >
                {toPersianDigits(String(unreadCount))}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {markAll.error ? <p className="mt-3 text-[12px] font-bold leading-5 text-danger">{apiErrorMessage(markAll.error)}</p> : null}
      {markRead.error ? <p className="mt-3 text-[12px] font-bold leading-5 text-danger">{apiErrorMessage(markRead.error)}</p> : null}

      {error ? (
        <ErrorState className="mt-4" title="خواندن اعلان ها انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />
      ) : isLoading && !data ? (
        <div className="mt-4 flex flex-col gap-2.5">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-[92px] rounded-[var(--ui-card-radius)]" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <Empty role="status" className="mt-4 min-h-[45dvh] border-none bg-transparent p-4">
          <EmptyHeader>
            <EmptyMedia variant="icon" className="size-14 rounded-[var(--ui-control-radius)] bg-brand-50 text-accent-ink">
              <Bell aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle className="text-[14px] font-extrabold text-ink">
              {filter === "all"
                ? "هنوز اعلانی دریافت نشده"
                : filter === "unread"
                  ? "همه اعلان ها خوانده شده اند"
                  : "اعلانی در این دسته نیست"}
            </EmptyTitle>
            <EmptyDescription className="text-[12px] leading-5 text-ink-subtle">
              {filter === "all" ? "اعلان های بیمه، عکس پرونده و کمربند اینجا می آیند" : "فیلتر دیگری را امتحان کنید"}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="mt-4 flex flex-col gap-2.5">
          {visible.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              // One in-flight PATCH at a time; a double tap must not send the same mark twice.
              onMarkRead={(id) => {
                if (!markRead.isMutating) void markRead.trigger(id);
              }}
            />
          ))}
        </div>
      )}
    </main>
  );
}
