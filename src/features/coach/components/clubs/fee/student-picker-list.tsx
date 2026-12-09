"use client";

import { StudentPickerSheetBody } from "@/features/coach/components/student-picker-sheet-body";
import { useClubMembers } from "@/features/coach/hooks/use-clubs";
import { useDebouncedSearch } from "@/features/coach/hooks/use-debounced-search";

export function StudentPickerList({
  clubId,
  pickedId,
  onSelect,
}: {
  clubId: string;
  pickedId: string | null;
  onSelect: (student: { id: string; name: string }) => void;
}) {
  const { search, setSearch, term } = useDebouncedSearch();

  const { data: members, isLoading } = useClubMembers(clubId, term || undefined);
  const activeMembers = (members ?? []).filter((member) => member.isActive);

  return (
    <StudentPickerSheetBody
      entries={activeMembers.map((member) => ({ id: member.studentId, name: member.student.fullName }))}
      search={search}
      onSearchChange={setSearch}
      selectedIds={pickedId ? [pickedId] : []}
      onToggle={(studentId) => {
        const member = activeMembers.find((item) => item.studentId === studentId);
        if (member) onSelect({ id: member.studentId, name: member.student.fullName });
      }}
      isLoading={isLoading && activeMembers.length === 0}
      emptyMessage={term ? "هنرجویی با این نام یا کد ملی پیدا نشد" : "هنرجوی فعالی در این باشگاه نیست"}
    />
  );
}
