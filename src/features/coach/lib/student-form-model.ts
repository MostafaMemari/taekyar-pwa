import { z } from "zod";
import { beltApiName, beltKeyOf } from "@/features/coach/lib/students-options";
import type { CreateStudentInput, StudentDetailRecord, UpdateStudentInput } from "@/features/coach/types";
import { toLatinDigits } from "@/lib/digits";
import { toGregorianDate, toJalaliDate } from "@/lib/jalali";
import type { StudentBeltKey } from "@/lib/student-belts";

const JALALI_PATTERN = /^\d{4}\/\d{1,2}\/\d{1,2}$/;

function isPastOrToday(jalali: string) {
  const iso = toGregorianDate(jalali);
  if (!iso) return false;

  const date = new Date(`${iso}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date <= today;
}

export const studentFormSchema = z.object({
  fullName: z.string().trim().min(2, "نام هنرجو باید حداقل ۲ حرف باشد").max(80, "نام هنرجو بیش از حد طولانی است"),
  nationalCode: z.string().regex(/^\d{10}$/, "کد ملی باید ۱۰ رقم باشد"),
  birthDate: z.string().regex(JALALI_PATTERN, "تاریخ تولد را انتخاب کنید").refine(isPastOrToday, "تاریخ تولد نمی تواند در آینده باشد"),
  fatherName: z.string().trim().max(80, "نام پدر بیش از حد طولانی است"),
  phone: z.string().regex(/^$|^09\d{9}$/, "شماره تماس باید ۱۱ رقم و با ۰۹ شروع شود"),
  landline: z.string().regex(/^$|^0\d{9,10}$/, "تلفن ثابت باید با پیش شماره شهر شروع شود"),
  belt: z.string().min(1, "کمربند فعلی را انتخاب کنید"),
  beltDate: z
    .string()
    .regex(JALALI_PATTERN, "تاریخ دریافت کمربند را انتخاب کنید")
    .refine(isPastOrToday, "تاریخ دریافت کمربند نمی تواند در آینده باشد"),
  height: z
    .string()
    .regex(/^$|^\d{2,3}$/, "قد را با عدد وارد کنید")
    .refine((value) => !value || (Number(value) >= 50 && Number(value) <= 260), "قد باید بین ۵۰ تا ۲۶۰ سانتی متر باشد"),
  weight: z
    .string()
    .regex(/^$|^\d{2,3}$/, "وزن را با عدد وارد کنید")
    .refine((value) => !value || (Number(value) >= 10 && Number(value) <= 300), "وزن باید بین ۱۰ تا ۳۰۰ کیلوگرم باشد"),
  membershipYear: z
    .string()
    .regex(/^$|^\d{4}$/, "سال شارژ باید ۴ رقم باشد")
    .refine((value) => !value || (Number(value) >= 1380 && Number(value) <= 1406), "سال شارژ باید بین ۱۳۸۰ و ۱۴۰۶ باشد"),
  expireImageDate: z.string(),
  clubId: z.string(),
  sessionId: z.string(),
});

export type StudentFormValues = z.infer<typeof studentFormSchema>;

export const quickStudentFormSchema = studentFormSchema.pick({
  fullName: true,
  nationalCode: true,
  birthDate: true,
  belt: true,
  beltDate: true,
  clubId: true,
  sessionId: true,
});

export type QuickStudentFormValues = z.infer<typeof quickStudentFormSchema>;

export const studentEditFormSchema = studentFormSchema.extend({ belt: z.string(), beltDate: z.string() });

export const emptyStudentForm: StudentFormValues = {
  fullName: "",
  nationalCode: "",
  birthDate: "",
  fatherName: "",
  phone: "",
  landline: "",
  belt: "",
  beltDate: "",
  height: "",
  weight: "",
  membershipYear: "",
  expireImageDate: "",
  clubId: "",
  sessionId: "",
};

export const emptyQuickStudentForm: QuickStudentFormValues = {
  fullName: "",
  nationalCode: "",
  birthDate: "",
  belt: "",
  beltDate: "",
  clubId: "",
  sessionId: "",
};

export function quickStudentFormToInput(values: QuickStudentFormValues): CreateStudentInput {
  return studentFormToInput({ ...emptyStudentForm, ...values });
}

export function studentDetailToForm(student: StudentDetailRecord): StudentFormValues {
  const toDateInput = (iso: string | null) => (iso ? toLatinDigits(toJalaliDate(iso)) : "");

  return {
    fullName: student.fullName,
    nationalCode: student.nationalCode,
    birthDate: toDateInput(student.birthDate),
    fatherName: student.fatherName ?? "",
    phone: student.phoneNumber ?? "",
    landline: student.landlineNumber ?? "",
    belt: student.currentBelt ? beltKeyOf(student.currentBelt.belt.name) : "",
    beltDate: student.currentBelt ? toDateInput(student.currentBelt.beltDate) : "",
    height: student.height ?? "",
    weight: student.weight ?? "",
    membershipYear: student.membershipYear ? String(student.membershipYear) : "",
    expireImageDate: toDateInput(student.expireImageDate),
    clubId: "",
    sessionId: "",
  };
}

export function studentFormToUpdateInput(values: StudentFormValues): UpdateStudentInput {
  return {
    phoneNumber: values.phone || null,
    landlineNumber: values.landline || null,
    expireImageDate: values.expireImageDate ? toGregorianDate(values.expireImageDate) : null,
  };
}

export function studentFormToInput(values: StudentFormValues): CreateStudentInput {
  return {
    fullName: values.fullName.trim(),
    nationalCode: values.nationalCode,
    birthDate: toGregorianDate(values.birthDate) ?? "",
    belt: beltApiName(values.belt as StudentBeltKey),
    beltDate: toGregorianDate(values.beltDate) ?? "",
    ...(values.fatherName.trim() ? { fatherName: values.fatherName.trim() } : {}),
    ...(values.phone ? { phoneNumber: values.phone } : {}),
    ...(values.landline ? { landlineNumber: values.landline } : {}),
    ...(values.membershipYear ? { membershipYear: Number(values.membershipYear) } : {}),
    ...(values.height ? { height: Number(values.height) } : {}),
    ...(values.weight ? { weight: Number(values.weight) } : {}),
  };
}
