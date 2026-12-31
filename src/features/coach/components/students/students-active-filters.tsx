import { ActiveFilterChip } from "@/features/coach/components/active-filter-chip";
import { ActiveFiltersBar } from "@/features/coach/components/active-filters-bar";
import {
  AGE_CATEGORY_LABELS,
  type AgeCategoryName,
  beltKeyOf,
  FEE_META,
  INSURANCE_META,
  type StudentBeltApiName,
} from "@/features/coach/lib/students-options";
import type { StudentFeeStatus, StudentInsuranceStatus } from "@/features/coach/types";
import { getStudentBeltMeta } from "@/lib/student-belts";

export function StudentsActiveFilters({
  belts,
  ages,
  insurances,
  fee,
  exam,
  clubs,
  onRemoveBelt,
  onRemoveAge,
  onRemoveInsurance,
  onRemoveFee,
  onRemoveExam,
  onRemoveClub,
  onClear,
}: {
  belts: StudentBeltApiName[];
  ages: AgeCategoryName[];
  insurances: StudentInsuranceStatus[];
  fee: StudentFeeStatus | null;
  exam: { label: string } | null;
  clubs: { id: string; label: string }[];
  onRemoveBelt: (value: StudentBeltApiName) => void;
  onRemoveAge: (value: AgeCategoryName) => void;
  onRemoveInsurance: (value: StudentInsuranceStatus) => void;
  onRemoveFee: () => void;
  onRemoveExam: () => void;
  onRemoveClub: (value: string) => void;
  onClear: () => void;
}) {
  if (belts.length + ages.length + insurances.length + clubs.length + (fee ? 1 : 0) + (exam ? 1 : 0) === 0) return null;

  return (
    <ActiveFiltersBar onClear={onClear}>
      {clubs.map((club) => (
        <ActiveFilterChip key={club.id} label={`باشگاه ${club.label}`} onRemove={() => onRemoveClub(club.id)} />
      ))}

      {belts.map((belt) => (
        <ActiveFilterChip key={belt} label={`کمربند ${getStudentBeltMeta(beltKeyOf(belt)).label}`} onRemove={() => onRemoveBelt(belt)} />
      ))}

      {ages.map((age) => (
        <ActiveFilterChip key={age} label={AGE_CATEGORY_LABELS[age]} onRemove={() => onRemoveAge(age)} />
      ))}

      {insurances.map((insurance) => (
        <ActiveFilterChip key={insurance} label={INSURANCE_META[insurance].shortLabel} onRemove={() => onRemoveInsurance(insurance)} />
      ))}

      {fee ? <ActiveFilterChip label={FEE_META[fee].shortLabel} onRemove={onRemoveFee} /> : null}

      {exam ? <ActiveFilterChip label={exam.label} onRemove={onRemoveExam} /> : null}
    </ActiveFiltersBar>
  );
}
