import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function AuthPageLead({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("mt-2 type-body text-ink-muted", className)} {...props} />;
}
