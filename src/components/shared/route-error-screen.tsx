"use client";

import { ChevronRight, RefreshCw, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

export function RouteErrorScreen({
  error,
  retry,
  homeHref,
  homeLabel,
}: {
  error: unknown;
  retry: () => void;
  homeHref: string;
  homeLabel: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <Empty className="w-full rounded-(--ui-card-radius) border border-[var(--card-line)] bg-card p-6 shadow-[var(--card-shadow)]">
        <EmptyHeader>
          <EmptyMedia variant="icon" className="size-12 rounded-[var(--ui-control-radius)] bg-danger-soft text-danger">
            <TriangleAlert className="size-6" aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle className="text-ink">خطایی رخ داد</EmptyTitle>
          <EmptyDescription className="text-ink-subtle">
            در نمایش این صفحه مشکلی پیش آمد. می توانید دوباره تلاش کنید یا به صفحه اصلی برگردید
          </EmptyDescription>
        </EmptyHeader>

        <EmptyContent>
          <Button
            type="button"
            variant="brand"
            className="h-11 w-full rounded-(--ui-control-radius) type-body-strong font-bold"
            onClick={() => retry()}
          >
            <RefreshCw data-icon="inline-start" aria-hidden="true" />
            تلاش دوباره
          </Button>
          <Button
            variant="outline"
            className="h-11 w-full rounded-(--ui-control-radius) type-body-strong font-bold"
            render={<Link href={homeHref} />}
            nativeButton={false}
          >
            <ChevronRight data-icon="inline-start" aria-hidden="true" />
            {homeLabel}
          </Button>
        </EmptyContent>
      </Empty>
    </main>
  );
}
