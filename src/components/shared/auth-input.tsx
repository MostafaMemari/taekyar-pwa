import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { cn } from "@/lib/utils";
import { useAuthFieldContext } from "./auth-field";

type AuthInputProps = ComponentProps<"input"> & { icon?: LucideIcon };

export function AuthInput({ icon: Icon, className, ...props }: AuthInputProps) {
  const field = useAuthFieldContext();
  const aria = field
    ? {
        "aria-invalid": field.invalid || undefined,
        "aria-describedby": field.describedBy,
        "aria-required": field.required || undefined,
      }
    : {};

  if (!Icon) {
    return <Input className={cn("h-12 rounded-(--ui-control-radius) px-4 text-center text-sm", className)} {...aria} {...props} />;
  }

  return (
    <InputGroup className="h-12 rounded-(--ui-control-radius)">
      <InputGroupAddon className="ps-3.5 pe-0 text-ink-subtle transition-colors group-focus-within/input-group:text-ring">
        <Icon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput className={cn("h-full px-3 text-center text-sm", className)} {...aria} {...props} />
    </InputGroup>
  );
}
