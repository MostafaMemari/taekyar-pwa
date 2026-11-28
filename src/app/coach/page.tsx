import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { DashboardHero } from "@/features/coach/components/dashboard/dashboard-hero";
import { DashboardNextClass } from "@/features/coach/components/dashboard/dashboard-next-class";
import { DashboardQuickGrid } from "@/features/coach/components/dashboard/dashboard-quick-grid";
import { DashboardTools } from "@/features/coach/components/dashboard/dashboard-tools";

export const metadata = { title: "داشبورد مربی" };

export default function CoachDashboardPage() {
  return (
    <main className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:duration-300">
      <DashboardHero />

      <CoachSheet className="flex flex-col gap-6">
        <DashboardQuickGrid />
        <DashboardNextClass />
        <DashboardTools />
      </CoachSheet>
    </main>
  );
}
