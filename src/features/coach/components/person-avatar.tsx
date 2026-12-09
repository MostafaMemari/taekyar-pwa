import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { beltAvatarStyle, type StudentBeltKey } from "@/lib/student-belts";
import { cn } from "@/lib/utils";

export function PersonAvatar({
  name,
  belt,
  className,
  fallbackClassName,
}: {
  name: string;
  belt?: StudentBeltKey | null;
  className?: string;
  fallbackClassName?: string;
}) {
  return (
    <Avatar className={cn("size-10", className)}>
      <AvatarFallback
        className={cn("text-body-strong", !belt && "bg-muted text-ink-body", fallbackClassName)}
        style={belt ? beltAvatarStyle(belt) : undefined}
      >
        {name.slice(0, 1)}
      </AvatarFallback>
    </Avatar>
  );
}
