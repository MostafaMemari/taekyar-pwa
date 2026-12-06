import { WifiOff } from "lucide-react";
import type { Metadata } from "next";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { OfflineRetryButton } from "@/features/pwa/components/offline-retry-button";

export const metadata: Metadata = { title: "اتصال اینترنت قطع است" };

export default function OfflinePage() {
  return (
    <main className="app-frame flex items-center justify-center px-5">
      <Empty className="w-full rounded-(--ui-card-radius) border border-[var(--card-line)] bg-card p-6 shadow-[var(--card-shadow)]">
        <EmptyHeader>
          <EmptyMedia variant="icon" className="size-12 rounded-[var(--ui-control-radius)] bg-brand-50 text-accent-ink">
            <WifiOff className="size-6" aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle className="text-[15px] font-extrabold text-ink">اتصال اینترنت قطع است</EmptyTitle>
          <EmptyDescription className="text-[12px] leading-5 text-ink-subtle">
            برای استفاده از تک یار به اینترنت نیاز دارید. اتصال خود را بررسی کنید و دوباره تلاش کنید
          </EmptyDescription>
        </EmptyHeader>

        <EmptyContent>
          <OfflineRetryButton />
        </EmptyContent>
      </Empty>
    </main>
  );
}
