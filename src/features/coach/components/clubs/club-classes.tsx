import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { SectionEmpty } from "@/features/coach/components/section-empty";
import { SessionCard } from "@/features/coach/components/sessions/session-card";
import { StatusFilterChips } from "@/features/coach/components/status-filter-chips";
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
  const activeCount = sessions.filter((session) => session.isActive).length;
  const visible = sessions.filter((session) => (filter === "all" ? true : filter === "active" ? session.isActive : !session.isActive));

  if (sessions.length === 0) {
    return <SectionEmpty icon={CalendarDays} title="هنوز کلاسی ثبت نشده" description="اولین کلاس را بسازید تا حضور و غیاب شروع شود" />;
  }

  return (
    <section>
      <StatusFilterChips
        label="فیلتر کلاس ها"
        value={filter}
        onChange={(next) => setFilter(next as "all" | "active" | "inactive")}
        options={[
          { value: "active", label: "فعال", count: activeCount },
          { value: "inactive", label: "غیرفعال", count: sessions.length - activeCount },
          { value: "all", label: "همه", count: sessions.length },
        ]}
      />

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
