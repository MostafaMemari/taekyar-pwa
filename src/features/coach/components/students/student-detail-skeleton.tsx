import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { SectionHeading } from "@/features/coach/components/section-heading";

export function StudentDetailSkeleton() {
  return (
    <main>
      <CoachBand>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <Button
              variant="ghost"
              size="icon"
              aria-label="بازگشت"
              className="size-11 shrink-0 band-control text-white"
              render={<Link href="/coach/students" />}
              nativeButton={false}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="size-11 rounded-full band-control" aria-hidden="true" />
            <span className="size-11 rounded-full band-control" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3.5">
          <Skeleton className="size-16 shrink-0 rounded-full bg-white/20" />
          <div className="min-w-0 flex-1">
            <Skeleton className="h-7 w-1/2 bg-white/25" />
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Skeleton className="h-6 w-20 rounded-[var(--ui-badge-radius)] bg-white/15" />
              <Skeleton className="h-6 w-24 rounded-[var(--ui-badge-radius)] bg-white/15" />
            </div>
          </div>
        </div>
      </CoachBand>

      <CoachSheet>
        <output className="flex flex-col gap-4" aria-label="در حال بارگذاری پرونده هنرجو">
          <div className="grid h-11 w-full grid-cols-4 gap-1 rounded-(--ui-tab-radius) bg-muted p-1">
            {[0, 1, 2, 3].map((index) => (
              <Skeleton key={index} className="rounded-(--ui-tab-radius)" />
            ))}
          </div>

          <section>
            <SectionHeading title="کمربند و ارتقا" action={<Skeleton className="h-5 w-14 rounded-full" />} />
            <Card className="gap-0 p-4">
              <div className="flex items-center gap-3">
                <Skeleton className="h-5 w-24 shrink-0 rounded-[var(--ui-badge-radius)]" />
                <div className="min-w-0 flex-1">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="mt-1.5 h-4 w-20" />
                  <Skeleton className="mt-1.5 h-3 w-28" />
                </div>
              </div>
              <div className="mt-4 border-t border-[var(--line-2)] pt-3">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-16 shrink-0" />
                </div>
                <Skeleton className="mt-2.5 h-2 w-full rounded-full" />
                <Skeleton className="mt-2 h-3 w-1/2" />
              </div>
              <Skeleton className="mt-4 h-11 w-full rounded-(--ui-control-radius)" />
            </Card>
          </section>

          <section>
            <SectionHeading title="بیمه ورزشی" action={<Skeleton className="h-5 w-14 rounded-full" />} />
            <Card className="gap-0 p-4">
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 shrink-0 rounded-[var(--ui-control-radius)]" />
                <Skeleton className="h-4 w-32" />
              </div>
              <Skeleton className="mt-3 h-2 w-full rounded-full" />
              <Skeleton className="mt-3 h-11 w-full rounded-(--ui-control-radius)" />
            </Card>
          </section>

          <section>
            <SectionHeading title="تمدید شارژ" />
            <Card className="gap-0 p-4">
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-4 w-14" />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="mt-3 h-11 w-full rounded-(--ui-control-radius)" />
            </Card>
          </section>

          <section>
            <SectionHeading title="قد و وزن" />
            <Card className="gap-0 p-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <Skeleton className="h-6 w-28 rounded-full" />
                <Skeleton className="h-6 w-32 rounded-full" />
              </div>
              <Skeleton className="mt-3 h-44 w-full rounded-[var(--ui-control-radius)]" />
              <Skeleton className="mt-3 h-11 w-full rounded-(--ui-control-radius)" />
            </Card>
          </section>

          <section>
            <SectionHeading title="حضور و غیاب" />
            <Card className="gap-0 p-4">
              <div className="flex flex-col gap-2.5">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-8 w-24" />
                <Skeleton className="mt-1 h-2 w-full rounded-full" />
                <div className="mt-1 flex flex-wrap gap-3">
                  {[0, 1, 2, 3].map((item) => (
                    <Skeleton key={item} className="h-3 w-12" />
                  ))}
                </div>
              </div>
              <Skeleton className="mx-auto mt-3 h-3 w-2/3" />
              <div className="mt-3 border-t border-[var(--line-2)] pt-1">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="flex items-center gap-3 border-b border-[var(--line-2)] py-2.5 last:border-b-0">
                    <div className="min-w-0 flex-1">
                      <Skeleton className="h-3 w-1/3" />
                      <Skeleton className="mt-1 h-2.5 w-1/2" />
                    </div>
                    <Skeleton className="h-4 w-12 shrink-0" />
                  </div>
                ))}
              </div>
              <Skeleton className="mt-3 h-11 w-full rounded-(--ui-control-radius)" />
            </Card>
          </section>
        </output>
      </CoachSheet>
    </main>
  );
}
