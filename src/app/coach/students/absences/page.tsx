import { AbsentStudentsList } from "@/features/coach/components/students/absent-students-list";

export const metadata = { title: "غیبت ها" };

export default function CoachStudentsAbsencesPage() {
  return (
    <main>
      <AbsentStudentsList />
    </main>
  );
}
