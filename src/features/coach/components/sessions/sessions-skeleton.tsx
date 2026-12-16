import { SessionCardSkeleton } from "./session-card-skeleton";

export function SessionsSkeleton() {
  return (
    <output className="mt-3 flex flex-col gap-3" aria-label="در حال بارگذاری کلاس ها">
      <SessionCardSkeleton />
      <SessionCardSkeleton />
      <SessionCardSkeleton />
    </output>
  );
}
