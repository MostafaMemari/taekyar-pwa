import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

export function RouteEmpty({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Empty role="status" className="mt-4 min-h-[45dvh] border-none bg-transparent p-6">
      <EmptyHeader>
        <EmptyMedia variant="icon" className="size-14 rounded-[var(--ui-control-radius)] bg-brand-50 text-accent-ink">
          <Icon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle className="text-ink">{title}</EmptyTitle>
        <EmptyDescription className="text-ink-subtle">{description}</EmptyDescription>
      </EmptyHeader>
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  );
}
