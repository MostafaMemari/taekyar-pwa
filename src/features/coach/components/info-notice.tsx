import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

export function InfoNotice({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Alert className={cn("rounded-(--ui-control-radius) border-none bg-info-soft/60 p-3 text-start", className)}>
      <Info className="text-info" aria-hidden="true" />
      <AlertDescription className="type-body text-pretty text-ink-muted">{children}</AlertDescription>
    </Alert>
  );
}
