import { cn } from "@/lib/utils";

export function LoadingDots({ className }: { className?: string }) {
  const dot = "size-(--loading-dot) rounded-full bg-current motion-safe:animate-[loading-dot_1.2s_ease-in-out_infinite]";

  return (
    <span aria-hidden="true" className={cn("inline-flex items-center justify-center gap-1.5 [--loading-dot:0.5rem]", className)}>
      <span className={dot} />
      <span className={dot} style={{ animationDelay: "-0.6s" }} />
      <span className={dot} />
    </span>
  );
}
