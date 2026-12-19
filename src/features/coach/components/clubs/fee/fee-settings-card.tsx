"use client";

import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { ClubFeeForm } from "./club-fee-form";

export function FeeSettingsCard({ clubId }: { clubId: string }) {
  return (
    <section>
      <SectionHeading title="تنظیم شهریه" />
      <Card className="flex flex-col gap-3 p-4">
        <ClubFeeForm clubId={clubId} />
      </Card>
    </section>
  );
}
