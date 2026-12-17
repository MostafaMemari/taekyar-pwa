import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";

export function DetailBand({
  title,
  avatar,
  icon: Icon,
  subtitle,
  subtitleDir,
  meta,
  backHref,
  chip,
  action,
  className,
}: {
  title: string;
  avatar?: ReactNode;
  icon?: LucideIcon;
  subtitle?: string;
  subtitleDir?: "ltr";
  meta?: ReactNode;
  backHref?: string;
  chip?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <CoachBand className={className}>
      <CoachBandBar
        backHref={backHref}
        chip={chip ? <span className="hero-chip band-control text-white">{chip}</span> : null}
        action={action}
      />

      <div className="mt-4 flex items-center gap-3.5">
        {avatar ??
          (Icon ? (
            <span className="band-tile grid size-16 shrink-0 place-items-center">
              <Icon className="size-7" aria-hidden="true" />
            </span>
          ) : null)}

        <div className="min-w-0 flex-1">
          <h1 className="page-title truncate">{title}</h1>
          {subtitle ? (
            <p className="mt-1 truncate type-caption text-white" dir={subtitleDir}>
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
      {meta ? <div className="mt-3 flex flex-wrap gap-1.5">{meta}</div> : null}
    </CoachBand>
  );
}
