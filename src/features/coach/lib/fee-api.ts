import { authRequest, authRequestWithMeta } from "@/features/auth/api";
import type { PagerMeta } from "@/lib/api/client";
import { toLatinDigits, toPersianDigits } from "@/lib/digits";
import { JALALI_MONTHS, todayJalali, toJalaliDate } from "@/lib/jalali";

// Money fields arrive as Prisma Decimal strings; display turns them into numbers.
export type ClubFeeRecord = {
  id: string;
  clubId: string;
  monthlyAmount: string;
  effectiveFrom: string;
  createdAt: string;
  updatedAt: string;
};

export type FeePaymentStatus = "CONFIRMED" | "CANCELLED" | "REFUNDED";

export type FeePeriodStatus = "UNPAID" | "PARTIAL" | "PAID" | "UNPRICED";

export type FeePaymentRecord = {
  id: string;
  studentId: string;
  amount: string;
  paidAt: string;
  note: string | null;
  status: FeePaymentStatus;
  cancelReason: string | null;
  refundNote: string | null;
  // The month's period status rides along: PAID means the month is fully settled, PARTIAL means installments continue.
  period: { periodStart: string; status: FeePeriodStatus };
  student: { id: string; fullName: string; nationalCode: string };
};

export type FeeDebtorStatusFilter = "UNPAID" | "PARTIAL";

export type FeeDebtorFilters = {
  year: number;
  month: number;
  status?: FeeDebtorStatusFilter;
  minMonthsOwed?: number;
  search?: string;
  membershipStatus?: "active" | "inactive";
  sessionId?: string;
  page?: number;
  take?: number;
};

export type FeeDebtors = {
  // Null when the viewed month starts before the club's first valid rate, so no amount is invented.
  summary: { monthlyAmount: string | null; debtorCount: number; totalDebt: string };
  debtors: Array<{
    studentId: string;
    fullName: string;
    monthsOwed: number;
    firstUnpaidMonth: string;
    totalDebt: string;
    membershipActive: boolean;
    // At least one owed month carries a partial payment, so the row reads «پرداخت ناقص».
    hasPartial: boolean;
    sessionNames: string[];
  }>;
  pager: PagerMeta;
};

export type FeeMonth = { year: number; month: number };

export type RecordFeePaymentInput = {
  studentId: string;
  year: number;
  month: number;
  amount: number;
  note?: string;
  // Declares the month settled inside the payment's own transaction; only due months accept it.
  settle?: boolean;
};

export function currentFeeMonth(): FeeMonth {
  const [year, month] = toLatinDigits(todayJalali()).slice(0, 7).split("/");
  return { year: Number(year), month: Number(month) };
}

export function nextFeeMonth(month: FeeMonth): FeeMonth {
  return month.month === 12 ? { year: month.year + 1, month: 1 } : { year: month.year, month: month.month + 1 };
}

export function feeMonthIndex(month: FeeMonth): number {
  return month.year * 12 + month.month;
}

// A rate may start in Farvardin of the previous Jalali year at the earliest, never in the future.
export function feeRateFloorMonth(now: FeeMonth = currentFeeMonth()): FeeMonth {
  return { year: now.year - 1, month: 1 };
}

export function clampFeeMonth(month: FeeMonth, min?: FeeMonth, max?: FeeMonth): FeeMonth {
  if (min && feeMonthIndex(month) < feeMonthIndex(min)) return min;
  if (max && feeMonthIndex(month) > feeMonthIndex(max)) return max;
  return month;
}

// The months of one Jalali year a picker can show, clipped to the membership window.
export function feeMonthsOfYear(year: number, min?: FeeMonth, max?: FeeMonth): FeeMonth[] {
  return Array.from({ length: 12 }, (_, index) => ({ year, month: index + 1 })).filter(
    (month) => (!min || feeMonthIndex(month) >= feeMonthIndex(min)) && (!max || feeMonthIndex(month) <= feeMonthIndex(max)),
  );
}

export function feeMonthLabel(month: FeeMonth): string {
  return `${JALALI_MONTHS[month.month - 1]} ${toPersianDigits(String(month.year))}`;
}

// A period's stored date reads back as its covering Jalali month.
export function feeMonthOfDate(iso: string): FeeMonth {
  const [year, month] = toLatinDigits(toJalaliDate(iso)).split("/").map(Number);
  return { year, month };
}

// "current" is editable in place, "scheduled" starts in a future month, "stale" moves a save to next month.
export type FeeRateState = "current" | "scheduled" | "stale";

function feeRateMonth(rate: { effectiveFrom: string }): { year: number; month: number } {
  const [year, month] = toLatinDigits(toJalaliDate(rate.effectiveFrom)).split("/").map(Number);
  return { year, month };
}

export function feeRateState(fee: ClubFeeRecord): FeeRateState {
  const rate = feeRateMonth(fee);
  const current = currentFeeMonth();
  if (rate.year > current.year || (rate.year === current.year && rate.month > current.month)) return "scheduled";
  if (rate.year === current.year && rate.month === current.month) return "current";
  return "stale";
}

export type ClubFeeRateRecord = {
  id: string;
  clubId: string;
  monthlyAmount: string;
  effectiveFrom: string;
};

// The amount the backend charges for this month: the latest rate effective no later than the month start.
export function rateAmountForMonth(rates: ClubFeeRateRecord[], month: FeeMonth): number | null {
  let amount: number | null = null;
  for (const rate of rates) {
    const { year, month: rateMonth } = feeRateMonth(rate);
    if (year < month.year || (year === month.year && rateMonth <= month.month)) amount = Number(rate.monthlyAmount);
    else break;
  }
  return amount;
}

// A membership bills from the club's first rate up to the current month; a club without a rate has no
// window at all, so no month is offered and no debt is invented.
export function clubBillingWindow(rates: ClubFeeRateRecord[], now: FeeMonth = currentFeeMonth()): { min: FeeMonth; max: FeeMonth } | null {
  const first = rates.reduce<FeeMonth | null>((earliest, rate) => {
    const month = feeRateMonth(rate);
    return !earliest || feeMonthIndex(month) < feeMonthIndex(earliest) ? month : earliest;
  }, null);

  if (!first || feeMonthIndex(first) > feeMonthIndex(now)) return null;

  return { min: first, max: now };
}

export function fetchClubFee(clubId: string): Promise<ClubFeeRecord | null> {
  return authRequest<ClubFeeRecord | null>(`club/${clubId}/fee`);
}

export function fetchClubFeeRates(clubId: string): Promise<ClubFeeRateRecord[]> {
  return authRequest<ClubFeeRateRecord[]>(`club/${clubId}/fee/rates`);
}

export function saveClubFee(clubId: string, monthlyAmount: number, effective?: FeeMonth): Promise<void> {
  return authRequest<unknown>(`club/${clubId}/fee`, {
    method: "put",
    json: { monthlyAmount, ...(effective && { effectiveYear: effective.year, effectiveMonth: effective.month }) },
  }).then(() => undefined);
}

export function feeMonthOfValue(value: string | null | undefined): FeeMonth | null {
  if (!value) return null;
  const [year, month] = value.split("-").map(Number);
  return Number.isFinite(year) && Number.isFinite(month) ? { year, month } : null;
}

export function fetchFeePayments(
  clubId: string,
  year: number,
  month: number,
  page: number,
): Promise<{ data: FeePaymentRecord[]; pager?: PagerMeta }> {
  return authRequestWithMeta<FeePaymentRecord[]>(`club/${clubId}/fee/payments?year=${year}&month=${month}&page=${page}&take=20`);
}

export function fetchFeeDebtors(clubId: string, filters: FeeDebtorFilters): Promise<FeeDebtors> {
  const params = new URLSearchParams({ year: String(filters.year), month: String(filters.month) });
  if (filters.status) params.set("status", filters.status);
  if (filters.minMonthsOwed !== undefined) params.set("minMonthsOwed", String(filters.minMonthsOwed));
  if (filters.search) params.set("search", filters.search);
  if (filters.membershipStatus) params.set("membershipStatus", filters.membershipStatus);
  if (filters.sessionId) params.set("sessionId", filters.sessionId);
  params.set("page", String(filters.page ?? 1));
  params.set("take", String(filters.take ?? 20));
  return authRequest<FeeDebtors>(`club/${clubId}/fee/debtors?${params.toString()}`);
}

export type StudentFeePeriod = {
  periodStart: string;
  expectedAmount: string | null;
  paidAmount: string;
  status: FeePeriodStatus;
  // Set when the coach declared the month settled; the flag survives later payments, cancellations and refunds.
  settledAt: string | null;
};

export type StudentFeePayment = {
  id: string;
  amount: string;
  paidAt: string;
  note: string | null;
  status: FeePaymentStatus;
  cancelReason: string | null;
  refundNote: string | null;
  period: { periodStart: string };
};

export type StudentFeeView = { periods: StudentFeePeriod[]; payments: StudentFeePayment[] };

export function fetchStudentFee(clubId: string, studentId: string): Promise<StudentFeeView> {
  return authRequest<StudentFeeView>(`club/${clubId}/fee/students/${studentId}`);
}

export function recordFeePayment(clubId: string, input: RecordFeePaymentInput): Promise<void> {
  return authRequest<unknown>(`club/${clubId}/fee/payments`, { method: "post", json: input }).then(() => undefined);
}

// Independently of the real payments, the coach can declare one due month settled or hand it back to
// the automatic paid/partial math. No money row is written and the flag never touches the amounts.
export function setFeeSettlement(clubId: string, studentId: string, month: FeeMonth, settled: boolean): Promise<void> {
  return authRequest<unknown>(`club/${clubId}/fee/students/${studentId}/settlement`, {
    method: "patch",
    json: { year: month.year, month: month.month, settled },
  }).then(() => undefined);
}

export function cancelFeePayment(clubId: string, paymentId: string, reason?: string): Promise<void> {
  const search = reason ? `?reason=${encodeURIComponent(reason)}` : "";
  return authRequest<unknown>(`club/${clubId}/fee/payments/${paymentId}${search}`, { method: "delete" }).then(() => undefined);
}

export function refundFeePayment(clubId: string, paymentId: string, reason?: string): Promise<void> {
  return authRequest<unknown>(`club/${clubId}/fee/payments/${paymentId}/refund`, {
    method: "post",
    json: { ...(reason && { reason }) },
  }).then(() => undefined);
}
