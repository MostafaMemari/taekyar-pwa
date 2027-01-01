import type { ReactNode } from "react";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";

export function SessionBand({
  name,
  backHref,
  action,
  className,
}: {
  name: string;
  backHref: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <CoachBand className={className}>
      <CoachBandBar backHref={backHref} title={name} action={action} />
    </CoachBand>
  );
}
