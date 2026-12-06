import { AttendanceDirectory } from "@/features/coach/components/attendance/attendance-directory";

export const metadata = { title: "حضور و غیاب" };

export default function CoachAttendancePage() {
  return (
    <main>
      <AttendanceDirectory />
    </main>
  );
}
