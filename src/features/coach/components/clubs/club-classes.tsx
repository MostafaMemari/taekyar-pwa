import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SectionEmpty } from "@/features/coach/components/section-empty";
import { SessionCard } from "@/features/coach/components/sessions/session-card";
import type { ClassSessionRecord } from "@/features/coach/lib/session-api";

export function ClubClasses({
  clubName,
  sessions,
  memberCounts,
  clubActive,
}: {
  clubName: string;
  sessions: ClassSessionRecord[];
  memberCounts?: Record<string, number>;
  clubActive: boolean;
}) {
  const [filter, setFilter] = useState<"all" | "active" | "inactive">("active");
  const visible = sessions.filter((session) => (filter === "all" ? true : filter === "active" ? session.isActive : !session.isActive));

  if (sessions.length === 0) {
    return <SectionEmpty icon={CalendarDays} title="هنوز کلاسی ثبت نشده" description="اولین کلاس را بسازید تا حضور و غیاب شروع شود" />;
  }

  return (
    <section>
      <ToggleGroup
        aria-label="فیلتر کلاس ها"
        value={[filter]}
        onValueChange={(next) => {
          const selected = next[0];
          if (selected) setFilter(selected as "all" | "active" | "inactive");
        }}
        variant="segmented"
        spacing={1}
        className="w-full rounded-full bg-muted p-1"
      >
        {[
          { value: "active", label: "فعال" },
          { value: "inactive", label: "غیرفعال" },
          { value: "all", label: "همه" },
        ].map((option) => (
          <ToggleGroupItem key={option.value} value={option.value} className="h-9 flex-1 rounded-full text-[12px] font-bold">
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <div className="mt-3 flex flex-col gap-2.5">
        {visible.length === 0 ? (
          <SectionEmpty
            icon={CalendarDays}
            title={filter === "active" ? "کلاس فعالی وجود ندارد" : "کلاس غیرفعالی وجود ندارد"}
            description="فیلتر دیگری را انتخاب کنید"
          />
        ) : (
          visible.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              clubName={clubName}
              memberCount={memberCounts?.[session.id]}
              canAttend={session.isActive && clubActive}
            />
          ))
        )}
      </div>
    </section>
  );
}
