"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StudentPickerRow } from "@/features/coach/components/student-picker-row";
import { useClubMembers } from "@/features/coach/hooks/use-clubs";

const SEARCH_DEBOUNCE_MS = 400;

// Single-choice roster picker, rendered as a swapped view of the payment sheet (never a stacked sheet).
export function StudentPickerList({
  clubId,
  pickedId,
  onSelect,
}: {
  clubId: string;
  pickedId: string | null;
  onSelect: (student: { id: string; name: string }) => void;
}) {
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");

  // The API does the search; typing waits for a pause so the list does not refetch per character.
  useEffect(() => {
    const timer = setTimeout(() => setTerm(search.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: members, isLoading } = useClubMembers(clubId, term || undefined);
  const activeMembers = (members ?? []).filter((member) => member.isActive);

  return (
    <div className="mt-3 flex flex-col gap-3">
      <div className="relative">
        <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="جستجوی نام یا کد ملی"
          aria-label="جستجوی نام یا کد ملی"
          className="h-11 rounded-(--ui-control-radius) ps-10"
        />
      </div>
      <div className="flex h-[50vh] flex-col gap-2 overflow-y-auto no-scrollbar">
        {isLoading && activeMembers.length === 0 ? (
          <div className="flex flex-col gap-2">
            {[0, 1, 2].map((row) => (
              <Skeleton key={row} className="h-14 w-full rounded-[var(--ui-control-radius)]" />
            ))}
          </div>
        ) : activeMembers.length === 0 ? (
          <p className="rounded-[var(--ui-control-radius)] bg-muted/60 p-4 text-center text-[12px] font-semibold leading-5 text-ink-subtle">
            {term ? "هنرجویی با این نام یا کد ملی پیدا نشد" : "هنرجوی فعالی در این باشگاه نیست"}
          </p>
        ) : (
          activeMembers.map((member) => (
            <StudentPickerRow
              key={member.studentId}
              name={member.student.fullName}
              selected={pickedId === member.studentId}
              onToggle={() => onSelect({ id: member.studentId, name: member.student.fullName })}
            />
          ))
        )}
      </div>
    </div>
  );
}
