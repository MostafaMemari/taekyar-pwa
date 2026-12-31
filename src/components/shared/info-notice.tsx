import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

export function InfoNotice({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <Alert id={id} className={cn("rounded-(--ui-control-radius) border-none bg-info-soft/60 p-3 text-start", className)}>
      <Info className="text-info" aria-hidden="true" />
      <AlertDescription className="type-body text-pretty text-ink-muted">{children}</AlertDescription>
    </Alert>
  );
}
