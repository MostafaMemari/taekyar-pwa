"use client";

import { AlertTriangle, Check, Monitor, ShieldCheck, Smartphone, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { clearSession, getSession } from "@/features/auth/session";
import { CoachPageHeader } from "@/features/coach/components/coach-page-header";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { ErrorState } from "@/features/coach/components/error-state";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { useRevokeAccountSession, useRevokeAllAccountSessions } from "@/features/coach/hooks/use-account-session-mutations";
import { useAccountSessions } from "@/features/coach/hooks/use-account-sessions";
import type { AccountSession } from "@/features/coach/types";
import { clearDataCache } from "@/lib/api/cache";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { useSheetTarget } from "@/lib/use-sheet-target";
import { cn } from "@/lib/utils";

const dateTimeFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { dateStyle: "short", timeStyle: "short" });

function describeDevice(session: AccountSession) {
  if (session.deviceName) return session.deviceName;

  const ua = session.userAgent ?? "";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\//.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "مرورگر";
  const os = /Windows/.test(ua)
    ? "ویندوز"
    : /Android/.test(ua)
      ? "اندروید"
      : /iPhone|iPad|iPod/.test(ua)
        ? "iOS"
        : /Mac OS X/.test(ua)
          ? "مک"
          : /Linux/.test(ua)
            ? "لینوکس"
            : "";

  return os ? `${browser} · ${os}` : browser;
}

function stateOf(session: AccountSession) {
  if (session.revokedAt) return "revoked" as const;
  if (new Date(session.expiresAt) < new Date()) return "expired" as const;
  return "active" as const;
}

function SessionCard({ session, current, onRevoke }: { session: AccountSession; current: boolean; onRevoke?: () => void }) {
  const state = stateOf(session);
  const isMobile = /Android|iPhone|iPad|iPod|mobile/i.test(session.platform ?? session.userAgent ?? "");
  const DeviceIcon = isMobile ? Smartphone : Monitor;

  return (
    <Card className={cn("flex-row items-start gap-3 rounded-(--ui-card-radius) px-3.5 py-3.5", current && "bg-brand-50/50 ring-brand-200")}>
      <span className="grid size-10 shrink-0 place-items-center rounded-[var(--ui-control-radius)] bg-muted text-ink-muted">
        <DeviceIcon className="size-5" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate type-body-strong text-ink">{describeDevice(session)}</p>
          {current ? (
            <StatusBadge tone="brand" className="shrink-0">
              <ShieldCheck aria-hidden="true" />
              نشست فعلی
            </StatusBadge>
          ) : state === "active" ? (
            <StatusBadge tone="success" className="shrink-0">
              <Check aria-hidden="true" />
              فعال
            </StatusBadge>
          ) : (
            <StatusBadge tone="neutral" className="shrink-0">
              <X aria-hidden="true" />
              {state === "revoked" ? "لغو شده" : "منقضی"}
            </StatusBadge>
          )}
        </div>

        <div className="mt-2 space-y-1 type-caption">
          <p className="flex items-center gap-1.5">
            <span className="shrink-0 text-ink-body">پلتفرم:</span>
            <span className="text-ink-body">{session.platform ?? "وب"}</span>
          </p>
          {session.ipAddress ? (
            <p className="flex items-center gap-1.5">
              <span className="shrink-0 text-ink-body">IP:</span>
              <span dir="ltr">{session.ipAddress}</span>
            </p>
          ) : null}
          <p className="text-ink-body">آخرین فعالیت: {dateTimeFormatter.format(new Date(session.lastUsedAt))}</p>
        </div>
      </div>

      {onRevoke ? (
        <Button
          variant="outline"
          size="sm"
          className="h-8 shrink-0 rounded-(--ui-control-radius) border-danger/30 type-caption font-bold text-danger hover:bg-danger-soft hover:text-danger tap-target"
          aria-haspopup="dialog"
          onClick={onRevoke}
        >
          خروج از نشست
        </Button>
      ) : null}
    </Card>
  );
}

export function SecurityScreen() {
  const router = useRouter();
  const { data, error, isLoading, mutate } = useAccountSessions();
  const revoke = useRevokeAccountSession();
  const revokeAll = useRevokeAllAccountSessions();
  const revokeSheet = useSheetTarget<AccountSession>();
  const [revokeAllOpen, setRevokeAllOpen] = useState(false);

  const sessions = data ?? [];
  const currentId = getSession()?.sessionId;
  const current = sessions.find((session) => session.id === currentId);
  const others = sessions.filter((session) => session.id !== currentId);

  const openRevoke = (session: AccountSession) => {
    revoke.reset();
    revokeSheet.openWith(session);
  };

  const openRevokeAll = () => {
    revokeAll.reset();
    setRevokeAllOpen(true);
  };

  const applyRevoke = async () => {
    if (!revokeSheet.target) return;

    try {
      await revoke.trigger(revokeSheet.target.id);
      toast.success("نشست بسته شد");
      revokeSheet.setOpen(false);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
      else toast.error(apiErrorMessage(requestError));
    }
  };

  const applyRevokeAll = async () => {
    try {
      await revokeAll.trigger();
      clearSession();
      void clearDataCache();
      router.replace("/login");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
      else toast.error(apiErrorMessage(requestError));
    }
  };

  return (
    <main className="min-h-dvh px-4 pb-44 pt-[max(1rem,env(safe-area-inset-top))]">
      <div className={PAGE_ENTER}>
        <CoachPageHeader title="نشست ها و دستگاه ها" backHref="/coach/settings" />

        {error ? (
          <ErrorState className="mt-4" title="خواندن نشست ها انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />
        ) : isLoading && !data ? (
          <>
            <section className="mt-5" aria-hidden="true">
              <SectionHeading title="نشست فعلی" />
              <Card className="flex-row items-start gap-3 rounded-(--ui-card-radius) bg-brand-50/50 px-3.5 py-3.5 ring-brand-200">
                <Skeleton className="size-10 shrink-0 rounded-(--ui-control-radius)" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5.5 w-1/3" />
                    <Skeleton className="h-5.5 w-16 shrink-0 rounded-(--ui-badge-radius)" />
                  </div>
                  <Skeleton className="mt-2 h-4.5 w-2/3" />
                  <Skeleton className="mt-1 h-4.5 w-1/2" />
                  <Skeleton className="mt-1 h-4.5 w-3/5" />
                </div>
              </Card>
            </section>

            <section className="mt-5" aria-hidden="true">
              <SectionHeading title="سایر نشست ها" />
              <div className="flex flex-col gap-2.5">
                {[0, 1].map((row) => (
                  <Card key={row} className="flex-row items-start gap-3 rounded-(--ui-card-radius) px-3.5 py-3.5">
                    <Skeleton className="size-10 shrink-0 rounded-(--ui-control-radius)" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-5.5 w-1/3" />
                        <Skeleton className="h-5.5 w-14 shrink-0 rounded-(--ui-badge-radius)" />
                      </div>
                      <Skeleton className="mt-2 h-4.5 w-2/3" />
                      <Skeleton className="mt-1 h-4.5 w-1/2" />
                      <Skeleton className="mt-1 h-4.5 w-3/5" />
                    </div>
                    <Skeleton className="h-8 w-20 shrink-0 rounded-(--ui-control-radius)" />
                  </Card>
                ))}
              </div>
            </section>
          </>
        ) : (
          <>
            {current ? (
              <section className="mt-5">
                <SectionHeading title="نشست فعلی" />
                <SessionCard session={current} current />
              </section>
            ) : null}

            <section className="mt-5">
              <SectionHeading title="سایر نشست ها" />
              {others.length === 0 ? (
                <Card className="rounded-(--ui-card-radius) px-4 py-6 text-center type-body text-ink-muted">
                  نشست دیگری روی این حساب ثبت نشده است
                </Card>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {others.map((session) => (
                    <SessionCard
                      key={session.id}
                      session={session}
                      current={false}
                      onRevoke={stateOf(session) === "active" ? () => openRevoke(session) : undefined}
                    />
                  ))}
                </div>
              )}
            </section>

            <section className="mt-8 rounded-(--ui-card-radius) border border-danger/20 bg-danger-soft/40 p-4">
              <h2 className="flex items-center gap-2 type-section text-danger">
                <AlertTriangle className="size-4" aria-hidden="true" />
                منطقه خطر
              </h2>
              <p className="mt-1 type-body text-danger/90">با لغو همه نشست ها از همه دستگاه ها خارج می شوید و باید دوباره وارد شوید</p>
              <Button
                variant="destructive"
                className="mt-3 h-11 w-full rounded-(--ui-control-radius) bg-danger type-caption font-bold text-white hover:bg-danger/90"
                aria-haspopup="dialog"
                aria-expanded={revokeAllOpen}
                onClick={openRevokeAll}
                disabled={sessions.length === 0}
              >
                لغو همه نشست ها
              </Button>
            </section>
          </>
        )}
      </div>

      <SheetFrame
        open={revokeSheet.open}
        onOpenChange={revokeSheet.setOpen}
        title="خروج از نشست"
        description="تایید خروج از نشست انتخاب شده"
      >
        <p className="rounded-(--ui-control-radius) bg-danger-soft/60 p-3 type-body text-ink-muted">
          نشست {revokeSheet.target ? describeDevice(revokeSheet.target) : ""} بسته می شود و برای استفاده از این دستگاه باید دوباره وارد شوید
        </p>

        {revoke.error ? <p className="pt-2 type-caption font-bold text-danger">{apiErrorMessage(revoke.error)}</p> : null}

        <SheetActions onSecondary={() => revokeSheet.setOpen(false)} secondaryDisabled={revoke.isMutating}>
          <Button
            variant="destructive"
            className="h-11 flex-[2] rounded-(--ui-control-radius) bg-danger type-caption font-bold text-white hover:bg-danger/90"
            onClick={applyRevoke}
            loading={revoke.isMutating}
          >
            {revoke.isMutating ? "در حال خروج..." : "خروج از نشست"}
          </Button>
        </SheetActions>
      </SheetFrame>

      <SheetFrame open={revokeAllOpen} onOpenChange={setRevokeAllOpen} title="لغو همه نشست ها" description="تایید لغو همه نشست ها">
        <p className="rounded-(--ui-control-radius) bg-danger-soft/60 p-3 type-body text-ink-muted">
          همه نشست ها از جمله نشست فعلی لغو می شوند و برای ادامه باید دوباره وارد حساب شوید
        </p>

        {revokeAll.error ? <p className="pt-2 type-caption font-bold text-danger">{apiErrorMessage(revokeAll.error)}</p> : null}

        <SheetActions onSecondary={() => setRevokeAllOpen(false)} secondaryDisabled={revokeAll.isMutating}>
          <Button
            variant="destructive"
            className="h-11 flex-[2] rounded-(--ui-control-radius) bg-danger type-caption font-bold text-white hover:bg-danger/90"
            onClick={applyRevokeAll}
            loading={revokeAll.isMutating}
          >
            {revokeAll.isMutating ? "در حال لغو..." : "لغو همه نشست ها"}
          </Button>
        </SheetActions>
      </SheetFrame>
    </main>
  );
}
