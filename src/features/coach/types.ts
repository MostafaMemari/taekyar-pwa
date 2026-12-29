import type { PagerMeta } from "@/lib/api/client";

export type AccountSession = {
  id: string;
  deviceId: string | null;
  deviceName: string | null;
  platform: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  expiresAt: string;
  lastUsedAt: string;
  revokedAt: string | null;
  createdAt: string;
};

export type AttendanceRecord = {
  id: string;
  classSessionId: string;
  studentId: string;
  sessionDate: string;
  status: AttendanceStatus;
  note: string | null;
};

export type ClassAttendanceEntry = {
  id: string;
  classSessionId: string;
  studentId: string;
  student: { id: string; fullName: string };
  attendance: AttendanceRecord | null;
  isGuest: boolean;
};

export type AttendanceItem = {
  studentId: string;
  status: AttendanceStatus;
  note: string | null;
};

export type SaveAttendanceInput = {
  sessionDate: string;
  items: AttendanceItem[];
};

export type StudentAttendanceSummaryRecord = { total: number; present: number; late: number; absent: number; excused: number };

export type StudentAttendanceEntry = {
  id: string;
  studentId: string;
  sessionDate: string;
  status: AttendanceStatus;
  note: string | null;
  classSession: { id: string; name: string; club: { id: string; name: string } };
};

export type StudentAttendance = { counts: StudentAttendanceSummaryRecord; records: StudentAttendanceEntry[] };

export type AbsentStudentsQuery = { minAbsences: number; clubId?: string | null };

export type AbsentStudentRecord = {
  studentId: string;
  fullName: string;
  absentCount: number;
  clubName: string | null;
  feeStatus: StudentFeeStatus | null;
};

export type ClubRecord = {
  id: string;
  coachId: string;
  name: string;
  gender: Gender;
  imageKey: string | null;
  address: string | null;
  isActive: boolean;
  studentsCount?: number;
  sessionsCount?: number;
  inactiveStudentsCount?: number;
  createdAt: string;
  updatedAt: string;
};

export type ClubInput = {
  name: string;
  address: string | null;
};

export type ClubMembershipRecord = {
  id: string;
  clubId: string;
  studentId: string;
  joinedAt: string;
  isActive: boolean;
  removedAt: string | null;
  updatedAt: string;
  billingStart?: string | null;
  club: ClubRecord;
};

export type ClubMemberRecord = {
  id: string;
  studentId: string;
  joinedAt: string;
  isActive: boolean;
  student: { id: string; fullName: string };
};

export type ClubMembersPage = { members: ClubMemberRecord[]; total: number };

export type Gender = "MALE" | "FEMALE";

export type AttendanceStatus = "PRESENT" | "LATE" | "ABSENT" | "EXCUSED";

export type WeekDay = "SATURDAY" | "SUNDAY" | "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY";

export type InvitationStatus = "PENDING" | "CONFIRMED" | "REJECTED";

export type CoachProfileRecord = {
  id: string;
  userId: string;
  fullName: string;
  nationalCode: string;
  gender: Gender;
  province: string;
  birthDate: string | null;
  imageKey: string | null;
  belt: string | null;
  mobile: string;
  createdAt: string;
  updatedAt: string;
};

export type CoachProfileInput = {
  birthDate?: string;
  belt: string | null;
};

export type BeltExamRecord = {
  id: string;
  name: string;
  examNumber: number;
  description: string | null;
  eventDate: string;
  registerDate: string;
  genders: Gender[];
  eventPlaces: string[];
  belts?: { id: string; name: string; level: number }[];
};

export type BeltTransitionRecord = {
  id: string;
  fromBeltId: string;
  toBeltId: string;
  durationMonths: number | null;
  minAge: number | null;
  maxAge: number | null;
  maxAgeExclusive: boolean;
  requiresExam: boolean;
  isActive: boolean;
  fromBelt: { id: string; name: string; level: number };
  toBelt: { id: string; name: string; level: number };
};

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
  summary: { monthlyAmount: string | null; debtorCount: number; totalDebt: string };
  debtors: Array<{
    studentId: string;
    fullName: string;
    monthsOwed: number;
    firstUnpaidMonth: string;
    totalDebt: string;
    membershipActive: boolean;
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
  settle?: boolean;
};

export type FeeRateState = "current" | "scheduled" | "stale";

export type ClubFeeRateRecord = {
  id: string;
  clubId: string;
  monthlyAmount: string;
  effectiveFrom: string;
};

export type StudentFeePeriod = {
  periodStart: string;
  expectedAmount: string | null;
  paidAmount: string;
  status: FeePeriodStatus;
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

export type InvitationStudent = {
  id: string;
  fullName: string;
  nationalCode: string;
  gender: Gender;
  imageKey: string | null;
};

export type InvitationRecord = {
  id: string;
  studentId: string;
  nationalCode: string;
  status: InvitationStatus;
  respondedAt: string | null;
  createdAt: string;
  student: InvitationStudent;
};

export type NotificationType = "INSURANCE_EXPIRING" | "PHOTO_EXPIRING" | "BELT_UPGRADE_DUE" | "BELT_PROMOTION" | "GENERAL";

export type NotificationRecord = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  isRead: boolean;
  readAt: string | null;
  sentAt: string;
  createdAt: string;
};

export type ClassSessionMember = {
  id: string;
  classSessionId: string;
  studentId: string;
  student: { id: string; fullName: string; clubMemberships?: { isActive: boolean }[] };
  createdAt: string;
};

export type ClassSessionClub = Pick<ClubRecord, "id" | "name" | "isActive"> & Partial<ClubRecord>;

export type ClassSessionRecord = {
  id: string;
  clubId: string;
  name: string;
  weekDays: WeekDay[];
  startTime: string;
  endTime: string;
  isActive: boolean;
  studentsCount?: number;
  activeStudentsCount?: number;
  inactiveStudentsCount?: number;
  createdAt: string;
  updatedAt: string;
  club?: ClassSessionClub;
};

export type ClassSessionInput = {
  name: string;
  weekDays: WeekDay[];
  startTime: string;
  endTime: string;
};

export type CreateClassSessionInput = ClassSessionInput & { clubId: string };

export type ClassSessionMembershipRecord = { id: string; classSessionId: string; studentId: string; classSession: ClassSessionRecord };

export type SessionStudentRow = { studentId: string; name: string; joinedAt: string; clubActive: boolean };

export type SessionStudentsPage = { members: SessionStudentRow[]; total: number };

export type StudentBeltRecord = {
  id: string;
  name: string;
  level: number;
  durationMonth: number;
};

export type StudentBeltAssignment = { beltDate: string; nextBeltDate: string | null; belt: StudentBeltRecord };

export type StudentMetricsRecord = { height: string | number | null; weight: string | number | null };

export type StudentRecord = {
  id: string;
  userId: string | null;
  fullName: string;
  gender: Gender;
  nationalCode: string;
  birthDate: string | null;
  sportsInsuranceDate: string | null;
  imageKey: string | null;
  membershipYear?: number | null;
  feeStatus?: "PAID" | "OWED" | null;
  currentBelt: StudentBeltAssignment | null;
  metrics: StudentMetricsRecord[];
};

export type StudentDetailRecord = {
  id: string;
  userId: string | null;
  fullName: string;
  gender: Gender;
  nationalCode: string;
  birthDate: string | null;
  sportsInsuranceDate: string | null;
  fatherName: string | null;
  phoneNumber: string | null;
  landlineNumber: string | null;
  province: string | null;
  membershipYear: number | null;
  expireImageDate: string | null;
  imageKey: string | null;
  createdAt: string;
  currentBelt: StudentBeltAssignment | null;
  height: string | null;
  weight: string | null;
};

export type StudentQuery = {
  page: number;
  take: number;
  search?: string;
  belt?: string[];
  ageCategory?: string[];
  insurance?: string[];
  beltExamId?: string;
  clubId?: string[];
  gender?: Gender;
  excludeIds?: string[];
  notInClubId?: string;
  notInSessionId?: string;
  fee?: "PAID" | "OWED";
  sortBy?: string;
  sortDirection?: string;
};

export type StudentFeedQuery = Omit<StudentQuery, "page" | "take">;

export type CreateStudentInput = {
  fullName: string;
  nationalCode: string;
  gender?: Gender;
  birthDate: string;
  belt: string;
  beltDate: string;
  province?: string;
  fatherName?: string;
  phoneNumber?: string;
  landlineNumber?: string;
  membershipYear?: number;
  height?: number;
  weight?: number;
};

export type UpdateStudentInput = {
  phoneNumber: string | null;
  landlineNumber: string | null;
  expireImageDate: string | null;
};

export type StudentInsuranceSummary = { valid: number; expiring: number; expired: number; none: number };

export type StudentStats = { total: number; byInsurance: StudentInsuranceSummary; expiringDays: number; feePaid: number; feeOwed: number };

export type AgeCategoryRecord = {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
};

export type StudentMetricRecord = { id: string; height: string; weight: string; recordedAt: string };

export type AssignBeltInput = { beltId: string; beltDate?: string; beltExamId?: string };

export type BeltRecord = { id: string; name: string; level: number; durationMonth?: number };

export type WeightClassCalculation = {
  weightClass: { id: string; label: string; minWeightKg: number; maxWeightKg: number | null };
  effectiveMaxWeightKg: number | null;
  allowanceKg: number;
};

export type WeightClassSuggestion = {
  weightClass: { id: string; label: string; minWeightKg: string; maxWeightKg: string | null };
  effectiveMaxWeightKg: number | null;
  allowanceKg: number;
};

export type StudentInsuranceStatus = "valid" | "expiring" | "expired" | "none";

export type StudentFeeStatus = "PAID" | "OWED";
