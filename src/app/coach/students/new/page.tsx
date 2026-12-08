import { CoachPageHeader } from "@/features/coach/components/coach-page-header";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { StudentForm } from "@/features/coach/components/students/student-form";

export const metadata = { title: "ثبت هنرجوی جدید" };

export default function NewStudentPage() {
  return (
    <main className="min-h-dvh px-4 pb-44 pt-[max(1rem,env(safe-area-inset-top))]">
      <div className={PAGE_ENTER}>
        <CoachPageHeader title="ثبت هنرجوی جدید" backHref="/coach/students" />
      </div>
      <StudentForm mode="create" />
    </main>
  );
}
