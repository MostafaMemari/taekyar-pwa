import { RefreshCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ErrorState({
  title,
  message,
  onRetry,
  className,
}: {
  title: string;
  message: string;
  onRetry: () => void;
  className?: string;
}) {
  return (
    <Alert className={cn("rounded-(--ui-card-radius) border-none bg-danger-soft/60 p-3.5 text-start", className)}>
      <AlertTitle className="type-caption font-bold text-danger">{title}</AlertTitle>
      <AlertDescription className="type-caption text-ink-muted">{message}</AlertDescription>
      <Button type="button" variant="outline" size="sm" className="mt-3 h-9 rounded-(--ui-control-radius) tap-target" onClick={onRetry}>
        <RefreshCw data-icon="inline-start" aria-hidden="true" />
        تلاش دوباره
      </Button>
    </Alert>
  );
}
