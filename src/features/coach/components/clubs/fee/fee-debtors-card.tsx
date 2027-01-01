"use client";

import { Banknote, ListFilter, Search } from "lucide-react";
import { Fragment, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/features/coach/components/error-state";
import { LoadMoreSentinel } from "@/features/coach/components/load-more-sentinel";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { useClub } from "@/features/coach/hooks/use-clubs";
import { useDebouncedSearch } from "@/features/coach/hooks/use-debounced-search";
import { useClubFee, useFeeDebtors } from "@/features/coach/hooks/use-fee";
import { useSessions } from "@/features/coach/hooks/use-sessions";
import { currentFeeMonth, feeMonthLabel } from "@/features/coach/lib/fee-api";
import type { FeeDebtorFilters, FeeDebtorStatusFilter, FeeDebtors, FeeMonth } from "@/features/coach/types";
import { apiErrorMessage } from "@/lib/api/client";
import { formatMoney, toPersianDigits } from "@/lib/digits";
import { useSheetTarget } from "@/lib/use-sheet-target";
import { FeeDebtorsFiltersSheet } from "./fee-debtors-filters-sheet";
import { FeePaymentSheet } from "./fee-payment-sheet";

type DebtorRow = FeeDebtors["debtors"][number];

function owedMonthOf(debtor: DebtorRow): FeeMonth {
  const [year, month] = debtor.firstUnpaidMonth.split("/");
  return { year: Number(year), month: Number(month) };
}

function DebtorStat({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-3 py-2.5">
      <span className="min-w-0 truncate type-caption text-ink-subtle">{label}</span>
      <b className="shrink-0 whitespace-nowrap type-body-strong tabular-nums text-ink-body">
        {value}
        {unit ? <span className="type-micro text-ink-subtle"> {unit}</span> : null}
      </b>
    </div>
  );
}

export function FeeDebtorsCard({ clubId, month }: { clubId: string; month: FeeMonth }) {
  const { data: fee, error: feeError, isLoading: feeLoading, mutate: mutateFee } = useClubFee(clubId);
  const { data: club } = useClub(clubId);

  const { data: sessionData } = useSessions(clubId);
  const [status, setStatus] = useState("ALL");
  const [membership, setMembership] = useState("active");
  const [minMonths, setMinMonths] = useState("1");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const { search, setSearch, term: searchTerm } = useDebouncedSearch();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const paySheet = useSheetTarget<DebtorRow>();

  const clubSessions = (sessionData?.sessions ?? []).filter((session) => session.isActive);

  const filters: FeeDebtorFilters = {
    year: month.year,
    month: month.month,
    ...(status !== "ALL" && { status: status as FeeDebtorStatusFilter }),
    ...(minMonths !== "1" && { minMonthsOwed: Number(minMonths) }),
    ...(searchTerm && { search: searchTerm }),
    ...(membership !== "ALL" && { membershipStatus: membership as FeeDebtorFilters["membershipStatus"] }),
    ...(sessionId && { sessionId }),
  };

  const { summary, debtors, hasMore, error, isLoading, isValidating, mutate, setSize } = useFeeDebtors(fee ? clubId : null, filters);

  const filterCount =
    (status !== "ALL" ? 1 : 0) + (membership !== "active" ? 1 : 0) + (minMonths !== "1" ? 1 : 0) + (sessionId !== null ? 1 : 0);
  const hasFilters = filterCount > 0 || searchTerm !== "";

  return (
    <section>
      <SectionHeading title="گزارش بدهکاران" />
      <Card className="flex flex-col gap-3 p-4">
        {(feeLoading || isLoading) && !summary ? (
          <div className="flex flex-col gap-3" aria-hidden="true">
            <div className="overflow-hidden rounded-(--ui-control-radius) bg-muted">
              {[0, 1, 2].map((row) => (
                <Fragment key={row}>
                  {row > 0 ? <Separator /> : null}
                  <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                    <Skeleton className="h-4.5 w-20" />
                    <Skeleton className="h-5.5 w-28" />
                  </div>
                </Fragment>
              ))}
            </div>
            <div className="border-t border-[var(--line-2)] pt-3">
              <div className="flex items-center gap-2">
                <Skeleton className="h-11 min-w-0 flex-1 rounded-(--ui-control-radius)" />
                <Skeleton className="size-11 shrink-0 rounded-(--ui-control-radius)" />
              </div>
            </div>
            <div className="border-t border-[var(--line-2)] pt-1">
              {[0, 1].map((row) => (
                <div key={row} className="border-b border-[var(--line-2)] py-2.5 last:border-b-0">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5.5 w-1/3 flex-1" />
                    <Skeleton className="h-5.5 w-16 shrink-0" />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <Skeleton className="h-4.5 w-1/2" />
                    <Skeleton className="h-9 w-24 shrink-0 rounded-(--ui-control-radius)" />
                  </div>
                  <Skeleton className="mt-1 h-4.5 w-2/3" />
                </div>
              ))}
            </div>
          </div>
        ) : feeError ? (
          <ErrorState
            title="خواندن شهریه انجام نشد"
            message={apiErrorMessage(feeError)}
            onRetry={() => {
              void mutateFee();
              void mutate();
            }}
          />
        ) : !fee ? (
          <p className="rounded-[var(--ui-control-radius)] bg-muted p-3 text-center type-body text-ink-muted">
            برای محاسبه بدهکاران، ابتدا مبلغ شهریه را در بخش تنظیم شهریه ثبت کنید
          </p>
        ) : error ? (
          <ErrorState title="خواندن گزارش انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />
        ) : summary ? (
          <>
            <div className="overflow-hidden rounded-(--ui-control-radius) bg-muted">
              <DebtorStat
                label="شهریه ماهانه"
                value={summary.monthlyAmount === null ? "—" : formatMoney(summary.monthlyAmount)}
                unit={summary.monthlyAmount === null ? undefined : "تومان"}
              />
              <Separator />
              <DebtorStat label="بدهکار" value={toPersianDigits(String(summary.debtorCount))} unit="نفر" />
              <Separator />
              <DebtorStat label="بدهی کل" value={formatMoney(summary.totalDebt)} unit="تومان" />
            </div>

            <div className="border-t border-[var(--line-2)] pt-3">
              <div className="flex items-center gap-2">
                <InputGroup className="h-11 min-w-0 flex-1 rounded-(--ui-control-radius)">
                  <InputGroupInput
                    type="search"
                    placeholder="جستجوی نام هنرجو..."
                    aria-label="جستجوی هنرجو در بدهکاران"
                    className="text-start text-[length:var(--text-body)] focus:placeholder:text-transparent"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                  <InputGroupAddon align="inline-end" className="pe-3">
                    <Search className="size-4 text-ink-subtle" aria-hidden="true" />
                  </InputGroupAddon>
                </InputGroup>
                <Button
                  type="button"
                  variant="field"
                  size="icon"
                  aria-label="فیلترها"
                  aria-haspopup="dialog"
                  className="relative size-11 shrink-0 rounded-(--ui-control-radius)"
                  onClick={() => setFiltersOpen(true)}
                >
                  <ListFilter aria-hidden="true" />
                  {filterCount > 0 ? (
                    <span className="absolute -top-1 -end-1 grid min-w-[16px] place-items-center rounded-full [background-image:var(--ui-brand-bg)] px-1 type-micro text-(--ui-brand-ink) tabular-nums">
                      {toPersianDigits(String(filterCount))}
                    </span>
                  ) : null}
                </Button>
              </div>
            </div>

            {debtors.length > 0 ? (
              <div className="border-t border-[var(--line-2)] pt-1">
                {debtors.map((debtor, index) => (
                  <Fragment key={debtor.studentId}>
                    {index > 0 ? <Separator /> : null}
                    <div className="py-2.5">
                      <div className="flex items-center gap-2">
                        <b className="min-w-0 flex-1 truncate type-body-strong text-ink-body">{debtor.fullName}</b>
                        {debtor.hasPartial ? <StatusBadge tone="warning">پرداخت ناقص</StatusBadge> : null}
                        {debtor.membershipActive ? <StatusBadge tone="success">فعال</StatusBadge> : <StatusBadge>غیرفعال</StatusBadge>}
                        <b className="shrink-0 type-body-strong tabular-nums text-ink-body">{formatMoney(debtor.totalDebt)}</b>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <span className="min-w-0 flex-1 truncate type-caption tabular-nums text-ink-subtle">
                          اولین ماه بدهی {toPersianDigits(debtor.firstUnpaidMonth)} · {toPersianDigits(String(debtor.monthsOwed))} ماه
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-9 shrink-0 gap-1 rounded-(--ui-control-radius) px-2.5 type-caption font-bold tap-target"
                          aria-haspopup="dialog"
                          onClick={() => {
                            paySheet.openWith(debtor);
                          }}
                        >
                          <Banknote data-icon="inline-start" aria-hidden="true" />
                          ثبت پرداخت
                        </Button>
                      </div>
                      <span className="mt-1 block truncate type-caption text-ink-subtle">
                        سانس: {debtor.sessionNames.length > 0 ? debtor.sessionNames.join(" · ") : "بدون سانس"}
                      </span>
                    </div>
                  </Fragment>
                ))}

                {isValidating && hasMore ? <Skeleton className="h-14 w-full rounded-(--ui-control-radius)" /> : null}
                <LoadMoreSentinel
                  disabled={!hasMore || isValidating || Boolean(error)}
                  onLoadMore={() => void setSize((current) => current + 1)}
                />
              </div>
            ) : (
              <p className="rounded-[var(--ui-control-radius)] bg-muted p-3 text-center type-body text-ink-muted">
                {hasFilters ? "با این فیلترها هنرجویی پیدا نشد" : "بدهی معوقه ای برای این ماه وجود ندارد"}
              </p>
            )}
          </>
        ) : null}
      </Card>

      <FeeDebtorsFiltersSheet
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        status={status}
        membership={membership}
        minMonths={minMonths}
        sessionId={sessionId}
        sessions={clubSessions.map((session) => ({ id: session.id, name: session.name }))}
        onStatusChange={setStatus}
        onMembershipChange={setMembership}
        onMinMonthsChange={setMinMonths}
        onSessionChange={setSessionId}
        onClear={() => {
          setStatus("ALL");
          setMembership("active");
          setMinMonths("1");
          setSessionId(null);
        }}
      />

      <FeePaymentSheet
        open={paySheet.open}
        onOpenChange={paySheet.setOpen}
        clubId={clubId}
        clubs={club ? [club] : undefined}
        month={paySheet.target ? owedMonthOf(paySheet.target) : currentFeeMonth()}
        initialStudentId={paySheet.target?.studentId}
        initialStudentName={paySheet.target?.fullName}
        subtitle={paySheet.target ? `${paySheet.target.fullName} · ${feeMonthLabel(owedMonthOf(paySheet.target))}` : undefined}
      />
    </section>
  );
}
