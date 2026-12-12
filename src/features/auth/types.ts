import type { SessionRole } from "@/features/auth/session";

export type StudentSignupData = {
  fullName: string;
  nationalCode: string;
  gender: string;
  province: string;
  birthDate: string;
  belt: string;
  beltDate: string;
  height?: number;
  weight?: number;
};

export type CoachSignupData = {
  fullName: string;
  nationalCode: string;
  gender: string;
  province: string;
  birthDate?: string;
  belt?: string;
};

export type CompleteStudentProfileData = {
  fullName: string;
  nationalCode: string;
  gender: string;
  birthDate?: string;
  fatherName?: string;
  phoneNumber?: string;
};

export type VerifyOtpResult = SessionResponse & {
  userId: string;
  type: SessionRole;
  student?: { id?: string };
  coach?: { id?: string };
};

export type SessionResponse = { sessionId: string };
