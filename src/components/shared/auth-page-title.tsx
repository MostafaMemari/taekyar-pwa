import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function AuthPageTitle({ className, ...props }: ComponentProps<"h1">) {
  return <h1 className={cn("type-title-auth text-ink", className)} {...props} />;
}
