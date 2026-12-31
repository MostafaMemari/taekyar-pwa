import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { SectionHeading } from "@/features/coach/components/section-heading";

function MembershipCardSkeleton() {
  return (
    <Card className="gap-0 p-4" aria-hidden="true">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 shrink-0 rounded-(--ui-control-radius)" />
        <div className="min-w-0 flex-1">
          <Skeleton className="h-5.5 w-1/3" />
          <Skeleton className="mt-0.5 h-4.5 w-2/3" />
        </div>
        <Skeleton className="h-5.5 w-12 shrink-0 rounded-(--ui-badge-radius)" />
      </div>
      <div className="mt-3 flex flex-col gap-2 border-t border-[var(--line-2)] pt-3">
        <Skeleton className="h-11 w-full rounded-(--ui-control-radius)" />
        <Skeleton className="h-11 w-full rounded-(--ui-control-radius)" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Skeleton className="h-10 rounded-(--ui-control-radius)" />
        <Skeleton className="h-10 rounded-(--ui-control-radius)" />
        <Skeleton className="col-span-2 h-10 rounded-(--ui-control-radius)" />
      </div>
    </Card>
  );
}

function InfoSkeleton() {
  return (
    <>
      <section>
        <SectionHeading title="کمربند و ارتقا" action={<Skeleton className="h-5.5 w-14 rounded-(--ui-badge-radius)" />} />
        <Card className="gap-0 p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-7 w-24 shrink-0 rounded-(--ui-control-radius)" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-4.5 w-16" />
              <Skeleton className="mt-0.5 h-5.5 w-20" />
              <Skeleton className="mt-0.5 h-4.5 w-28" />
            </div>
          </div>
          <div className="mt-4 border-t border-[var(--line-2)] pt-3">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-5.5 w-32" />
              <Skeleton className="h-4.5 w-16 shrink-0" />
            </div>
            <Skeleton className="mt-1.5 h-4.5 w-2/3" />
            <Skeleton className="mt-2.5 h-2 w-full rounded-full" />
            <Skeleton className="mt-2 h-4.5 w-1/2" />
          </div>
          <Skeleton className="mt-4 h-11 w-full rounded-(--ui-control-radius)" />
        </Card>
      </section>

      <section>
        <SectionHeading title="بیمه ورزشی" action={<Skeleton className="h-5.5 w-14 rounded-(--ui-badge-radius)" />} />
        <Card className="gap-0 p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 shrink-0 rounded-(--ui-control-radius)" />
            <Skeleton className="h-5.5 w-32" />
          </div>
          <Skeleton className="mt-3 h-2 w-full rounded-full" />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Skeleton className="h-11 w-full rounded-(--ui-control-radius)" />
            <Skeleton className="h-11 w-full rounded-(--ui-control-radius)" />
          </div>
        </Card>
      </section>

      <section>
        <SectionHeading title="تمدید شارژ" />
        <Card className="gap-0 p-4">
          <div className="flex min-h-6 items-center justify-between gap-3">
            <Skeleton className="h-4.5 w-16" />
            <Skeleton className="h-5.5 w-14" />
          </div>
          <div className="mt-3 flex min-h-6 items-center justify-between gap-3">
            <Skeleton className="h-4.5 w-28" />
            <Skeleton className="h-5.5 w-16" />
          </div>
          <Skeleton className="mt-3 h-11 w-full rounded-(--ui-control-radius)" />
        </Card>
      </section>

      <section>
        <SectionHeading title="قد و وزن" />
        <Card className="gap-0 p-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="mt-2 h-44 w-full rounded-(--ui-control-radius)" />
          <Skeleton className="mt-3 h-11 w-full rounded-(--ui-control-radius)" />
        </Card>
      </section>

      <section>
        <SectionHeading title="حضور و غیاب" />
        <Card className="gap-0 p-4">
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-col gap-1">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-9 w-24" />
            </div>
            <Skeleton className="h-2 w-full rounded-full" />
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="flex items-center gap-1.5">
                  <Skeleton className="size-1.5 rounded-full" />
                  <Skeleton className="h-4.5 w-10" />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 border-t border-[var(--line-2)] pt-2.5">
            <Skeleton className="mx-auto h-4.5 w-2/3" />
          </div>
          <div className="mt-3 border-t border-[var(--line-2)] pt-1">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-3 border-b border-[var(--line-2)] py-2.5 last:border-b-0">
                <div className="min-w-0 flex-1">
                  <Skeleton className="h-4.5 w-1/3" />
                  <Skeleton className="mt-0.5 h-4 w-1/2" />
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Skeleton className="size-1.5 rounded-full" />
                  <Skeleton className="h-4.5 w-10" />
                </div>
              </div>
            ))}
          </div>
          <Skeleton className="mt-3 h-11 w-full rounded-(--ui-control-radius)" />
        </Card>
      </section>
    </>
  );
}

function FeeSkeleton() {
  return (
    <>
      {[0, 1].map((row) => (
        <section key={row}>
          <Skeleton className="mb-3 h-5.5 w-24" />
          <Card className="gap-0 px-4 py-1">
            {[0, 1, 2].map((index) => (
              <div key={index} className="py-2.5">
                <div className="flex items-center gap-1.5">
                  <Skeleton className="h-5.5 w-1/3" />
                  <Skeleton className="h-6 w-12 shrink-0 rounded-(--ui-badge-radius)" />
                </div>
                <Skeleton className="mt-0.5 h-4.5 w-2/3" />
              </div>
            ))}
          </Card>
        </section>
      ))}
    </>
  );
}

function SpecsSkeleton() {
  const sections = [
    { rows: 4, label: "شناسنامه" },
    { rows: 3, label: "تماس" },
    { rows: 4, label: "پرونده" },
  ];

  return (
    <>
      {sections.map((section) => (
        <section key={section.label}>
          <SectionHeading title={section.label} />
          <Card className="gap-0 py-1">
            {Array.from({ length: section.rows }, (_, index) => index + 1).map((row) => (
              <div key={row} className="flex h-10 items-center justify-between gap-3 border-b border-[var(--line-2)] px-4 last:border-b-0">
                <Skeleton className="h-4.5 w-16" />
                <Skeleton className="h-5.5 w-24" />
              </div>
            ))}
          </Card>
        </section>
      ))}
    </>
  );
}

export function StudentDetailSkeleton({ tab = "info" }: { tab?: string }) {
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
            <span className="size-11 band-control" aria-hidden="true" />
            <span className="size-11 band-control" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3.5">
          <Skeleton className="size-16 shrink-0 rounded-full bg-white/20" />
          <div className="min-w-0 flex-1">
            <Skeleton className="h-7.5 w-1/2 bg-white/25" />
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Skeleton className="h-6.5 w-20 rounded-(--ui-badge-radius) bg-white/15" />
              <Skeleton className="h-6.5 w-24 rounded-(--ui-badge-radius) bg-white/15" />
              <Skeleton className="h-6.5 w-28 rounded-(--ui-badge-radius) bg-white/15" />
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

          {tab === "clubs" ? (
            <div className="flex flex-col gap-2.5">
              <MembershipCardSkeleton />
              <MembershipCardSkeleton />
            </div>
          ) : tab === "fee" ? (
            <FeeSkeleton />
          ) : tab === "specs" ? (
            <SpecsSkeleton />
          ) : (
            <InfoSkeleton />
          )}
        </output>
      </CoachSheet>
    </main>
  );
}
