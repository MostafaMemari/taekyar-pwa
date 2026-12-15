import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { DashboardHero } from "@/features/coach/components/dashboard/dashboard-hero";
import { DashboardQuickGrid } from "@/features/coach/components/dashboard/dashboard-quick-grid";
import { DashboardTodayClasses } from "@/features/coach/components/dashboard/dashboard-today-classes";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";

export const metadata = { title: "داشبورد مربی" };

export default function CoachDashboardPage() {
  return (
    <main>
      <DashboardHero />

      <CoachSheet className={`flex flex-col gap-6 ${PAGE_ENTER}`}>
        <DashboardQuickGrid />
        <DashboardTodayClasses />
      </CoachSheet>
    </main>
  );
}
