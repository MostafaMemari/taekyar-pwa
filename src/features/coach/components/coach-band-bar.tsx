import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { TaekyarMark } from "@/components/shared/taekyar-mark";
import { Button } from "@/components/ui/button";
import { CoachBell } from "@/features/coach/components/coach-bell";

export function CoachBandBar({
  backHref,
  title,
  subtitle,
  chip,
  action,
  icon,
  bell = true,
}: {
  backHref?: string;
  title?: string;
  subtitle?: string;
  chip?: ReactNode;
  action?: ReactNode;
  icon?: LucideIcon;
  bell?: boolean;
}) {
  const Icon = icon;

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2.5">
        {backHref ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label="بازگشت"
            className="size-11 shrink-0 band-control text-white"
            render={<Link href={backHref} />}
            nativeButton={false}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        ) : (
          <span className="grid size-11 shrink-0 place-items-center band-control" aria-hidden="true">
            {Icon ? <Icon className="size-5 text-white" /> : <TaekyarMark className="size-5 text-white" />}
          </span>
        )}
        {title ? (
          <span className="min-w-0">
            <span className="flex min-w-0 items-center gap-2">
              <h1 className="page-title min-w-0 truncate">{title}</h1>
              {chip}
            </span>
            {subtitle ? <p className="truncate type-caption text-white">{subtitle}</p> : null}
          </span>
        ) : (
          chip
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {action}
        {bell ? <CoachBell /> : null}
      </div>
    </div>
  );
}
