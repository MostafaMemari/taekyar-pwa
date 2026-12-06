"use client";

import { CircleAlert, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { toast } from "@/components/ding-toaster";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { useFederationImportJob } from "@/features/admin/hooks/use-federation-mutations";
import type { FederationImportStatus } from "@/features/admin/lib/admin-api";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";

const STATUS_META: Record<FederationImportStatus["status"], { label: string; tone: "success" | "warning" | "danger" | "info" }> = {
  running: { label: "در حال اجرا", tone: "info" },
  completed: { label: "تکمیل شده", tone: "success" },
  failed: { label: "ناموفق", tone: "danger" },
  interrupted: { label: "متوقف شده", tone: "warning" },
};

const PHASE_LABELS: Record<FederationImportStatus["phase"], string> = {
  search: "جستجوی مربی",
  walk: "پیمایش صفحات",
  select: "انتخاب اطلاعات",
  pages: "دریافت صفحات",
  finalizing: "ثبت نهایی هنرجوها",
};

export function FederationImportJobStatus({ jobId }: { jobId: string }) {
  const router = useRouter();
  const { status, statusError, isPolling, isRevalidating } = useFederationImportJob(jobId);
  const observedActive = useRef(false);
  const notified = useRef(false);

  useEffect(() => {
    if (statusError instanceof ApiError && statusError.status === 401) router.replace("/login");
  }, [statusError, router]);

  useEffect(() => {
    if (!status) return;
    if (status.status !== "completed") {
      observedActive.current = true;
      return;
    }
    if (!observedActive.current || !status.result || notified.current) return;

    notified.current = true;
    toast.success(
      `از ${toPersianDigits(String(status.result.fetched))} ردیف فدراسیون، ${toPersianDigits(String(status.result.accepted))} هنرجو ثبت شد`,
    );
  }, [status]);

  const statusMeta =
    statusError && !isPolling
      ? { label: "دریافت وضعیت ناموفق", tone: "danger" as const }
      : status?.status === "interrupted"
        ? { label: "در حال ازسرگیری", tone: "warning" as const }
        : status?.status === "failed" && isPolling
          ? { label: "در حال تکمیل ثبت", tone: "warning" as const }
          : status
            ? STATUS_META[status.status]
            : { label: "در حال دریافت وضعیت", tone: "info" as const };
  const phaseLabel = !status ? "در انتظار اولین وضعیت" : isRevalidating ? "در حال به روزرسانی لیست هنرجوها" : PHASE_LABELS[status.phase];
  const error = statusError ? apiErrorMessage(statusError) : status?.error;

  return (
    <Card className="gap-0 p-0" aria-label={`وضعیت job ${jobId}`}>
      <div className="flex items-start gap-3 p-4 pb-3">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-[var(--ui-control-radius)] bg-info-soft text-info"
          aria-hidden="true"
        >
          <Download className="size-5" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[14px] font-extrabold text-ink">{status?.coach?.fullName ?? "کار ورود از فدراسیون"}</p>
              <p className="mt-1 text-[12px] font-semibold text-ink-subtle">{phaseLabel}</p>
            </div>

            <StatusBadge tone={statusMeta.tone} className="shrink-0">
              <span aria-live="polite">{statusMeta.label}</span>
            </StatusBadge>
          </div>

          <p className="mt-2 text-[11px] font-medium text-ink-muted">شناسه پیگیری</p>
          <p dir="ltr" className="mt-0.5 break-all text-start font-mono text-[11px] leading-5 text-ink-muted">
            {jobId}
          </p>
        </div>
      </div>

      {status ? (
        <dl className="grid grid-cols-2 border-y border-[var(--line-2)] bg-[var(--surface-2)]">
          <div className="flex flex-col-reverse items-center py-3">
            <dt className="mt-1 text-[12px] font-bold text-ink-subtle">صفحات</dt>
            <dd className="text-[14px] font-extrabold tabular-nums text-ink">
              {toPersianDigits(String(status.pagesFetched))}
              {status.totalPages !== null ? ` از ${toPersianDigits(String(status.totalPages))}` : ""}
            </dd>
          </div>
          <div className="flex flex-col-reverse items-center border-s border-[var(--line-2)] py-3">
            <dt className="mt-1 text-[12px] font-bold text-ink-subtle">ردیف های جمع آوری شده</dt>
            <dd className="text-[14px] font-extrabold tabular-nums text-ink">{toPersianDigits(String(status.itemsCollected))}</dd>
          </div>
        </dl>
      ) : null}

      {status?.result || error ? (
        <div className="flex flex-col gap-3 px-4 py-3">
          {status?.result ? (
            <p className="text-[12px] font-semibold text-ink-body">
              از {toPersianDigits(String(status.result.fetched))} ردیف، {toPersianDigits(String(status.result.accepted))} هنرجو ثبت شد
            </p>
          ) : null}

          {error ? (
            <Alert variant="destructive" className="bg-destructive/10">
              <CircleAlert aria-hidden="true" />
              <AlertDescription className="text-[12px]">{error}</AlertDescription>
            </Alert>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
