import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { SectionEmpty } from "@/features/coach/components/section-empty";
import { SessionCard } from "@/features/coach/components/sessions/session-card";
import {
  matchesStatusFilter,
  type StatusFilter,
  StatusFilterChips,
  statusFilterOptions,
} from "@/features/coach/components/status-filter-chips";
import type { ClassSessionRecord } from "@/features/coach/types";

export function ClubClasses({ clubName, sessions, clubActive }: { clubName: string; sessions: ClassSessionRecord[]; clubActive: boolean }) {
  const [filter, setFilter] = useState<StatusFilter>("active");
  const activeCount = sessions.filter((session) => session.isActive).length;
  const visible = sessions.filter((session) => matchesStatusFilter(session.isActive, filter));

  if (sessions.length === 0) {
    return <SectionEmpty icon={CalendarDays} title="هنوز کلاسی ثبت نشده" description="اولین کلاس را بسازید تا حضور و غیاب شروع شود" />;
  }

  return (
    <section>
      <StatusFilterChips
        label="فیلتر کلاس ها"
        value={filter}
        onChange={setFilter}
        options={statusFilterOptions({ active: activeCount, inactive: sessions.length - activeCount, all: sessions.length })}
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
              showClub={false}
              memberCount={session.studentsCount}
              canAttend={session.isActive && clubActive}
            />
          ))
        )}
      </div>
    </section>
  );
}
