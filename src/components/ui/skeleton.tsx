import { cn } from "cn";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="skeleton" className={cn("motion-safe:animate-pulse rounded-(--ui-badge-radius) bg-muted", className)} {...props} />
  );
}

export { Skeleton };
