import { ExamsScreen } from "@/features/coach/components/exams/exams-screen";

export const metadata = { title: "آزمون های فدراسیون" };

export default function CoachExamsPage() {
  return (
    <main className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:duration-300">
      <ExamsScreen />
    </main>
  );
}
