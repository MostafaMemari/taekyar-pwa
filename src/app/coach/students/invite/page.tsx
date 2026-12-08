import { CoachPageHeader } from "@/features/coach/components/coach-page-header";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { InviteForm } from "@/features/coach/components/students/invite-form";

export const metadata = { title: "افزودن / دعوت هنرجو" };

export default function InviteStudentPage() {
  return (
    <main className="min-h-dvh px-4 pb-44 pt-[max(1rem,env(safe-area-inset-top))]">
      <div className={PAGE_ENTER}>
        <CoachPageHeader title="افزودن / دعوت هنرجو" backHref="/coach/students" />
      </div>
      <InviteForm />
    </main>
  );
}
