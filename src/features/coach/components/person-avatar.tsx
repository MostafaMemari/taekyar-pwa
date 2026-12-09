import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { beltAvatarStyle, type StudentBeltKey } from "@/lib/student-belts";
import { cn } from "@/lib/utils";

export function PersonAvatar({
  name,
  belt,
  src,
  className,
  fallbackClassName,
}: {
  name: string;
  belt?: StudentBeltKey | null;
  src?: string | null;
  className?: string;
  fallbackClassName?: string;
}) {
  return (
    <Avatar className={cn("size-10", className)}>
      {src ? <AvatarImage src={src} alt={name} /> : null}
      <AvatarFallback
        className={cn("text-body-strong", !belt && "bg-muted text-ink-body", fallbackClassName)}
        style={belt ? beltAvatarStyle(belt) : undefined}
      >
        {name.slice(0, 1)}
      </AvatarFallback>
    </Avatar>
  );
}
