import { Landmark } from "lucide-react";
import type { ReactNode } from "react";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
import { PersonAvatar } from "@/features/coach/components/person-avatar";
import { imageUrlOf } from "@/lib/images";
import { beltDotStyle, type StudentBeltKey, studentBeltLabel } from "@/lib/student-belts";

export function StudentBand({
  fullName,
  belt,
  imageKey,
  clubName,
  backHref,
  chip,
  action,
  meta,
  className,
}: {
  fullName: string;
  belt?: StudentBeltKey | null;
  imageKey?: string | null;
  clubName?: string | null;
  backHref: string;
  chip?: ReactNode;
  action?: ReactNode;
  meta?: ReactNode;
  className?: string;
}) {
  return (
    <CoachBand className={className}>
      <CoachBandBar
        backHref={backHref}
        chip={chip ? <span className="hero-chip shrink-0 band-control text-white">{chip}</span> : null}
        action={action}
      />

      <div className="mt-4 flex items-center gap-3.5">
        <PersonAvatar
          name={fullName}
          belt={belt}
          src={imageUrlOf(imageKey)}
          className="size-16 shrink-0 ring-2 ring-white/25"
          fallbackClassName="text-heading"
        />
        <div className="min-w-0 flex-1">
          <h1 className="page-title truncate">{fullName}</h1>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="meta-glass">
              <span
                className="size-2.5 rounded-full ring-2 ring-white/30"
                style={belt ? beltDotStyle(belt) : undefined}
                aria-hidden="true"
              />
              {belt ? studentBeltLabel(belt) : "بدون کمربند"}
            </span>
            {clubName !== undefined ? (
              <span className="meta-glass">
                <Landmark className="size-3.5 shrink-0" aria-hidden="true" />
                {clubName ?? "بدون باشگاه"}
              </span>
            ) : null}
            {meta}
          </div>
        </div>
      </div>
    </CoachBand>
  );
}
