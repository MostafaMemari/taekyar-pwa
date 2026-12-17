import { Landmark } from "lucide-react";
import type { ReactNode } from "react";
import { DetailBand } from "@/features/coach/components/detail-band";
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
    <DetailBand
      className={className}
      title={fullName}
      avatar={
        <PersonAvatar
          name={fullName}
          belt={belt}
          src={imageUrlOf(imageKey)}
          className="size-16 shrink-0 ring-2 ring-white/25"
          fallbackClassName="text-heading"
        />
      }
      backHref={backHref}
      chip={chip}
      action={action}
      meta={
        <>
          <span className="meta-glass">
            <span className="size-2.5 rounded-full ring-2 ring-white/30" style={belt ? beltDotStyle(belt) : undefined} aria-hidden="true" />
            {belt ? studentBeltLabel(belt) : "بدون کمربند"}
          </span>
          {clubName !== undefined ? (
            <span className="meta-glass">
              <Landmark className="size-3.5 shrink-0" aria-hidden="true" />
              {clubName ?? "بدون باشگاه"}
            </span>
          ) : null}
          {meta}
        </>
      }
    />
  );
}
