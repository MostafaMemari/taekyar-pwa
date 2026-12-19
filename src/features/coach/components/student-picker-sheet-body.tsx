"use client";

import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/features/coach/components/error-state";
import { LoadMoreSentinel } from "@/features/coach/components/load-more-sentinel";
import { StudentPickerRow } from "@/features/coach/components/student-picker-row";

export type StudentPickerEntry = {
  id: string;
  name: string;
  trailing?: ReactNode;
};

export function StudentPickerSheetBody({
  entries,
  search,
  onSearchChange,
  selectedIds = [],
  onToggle,
  hrefFor,
  onNavigate,
  isLoading = false,
  errorMessage,
  onRetry,
  emptyMessage,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  children,
}: {
  entries: StudentPickerEntry[];
  search: string;
  onSearchChange: (value: string) => void;
  selectedIds?: string[];
  onToggle?: (id: string) => void;
  hrefFor?: (id: string) => string;
  onNavigate?: () => void;
  isLoading?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  emptyMessage: string;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  children?: ReactNode;
}) {
  const searchable = entries.length > 0 || search.length > 0;

  return (
    <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3 group-data-[keyboard=true]:mt-1 group-data-[keyboard=true]:gap-2">
      {searchable ? (
        <div className="relative shrink-0">
          <Search
            className="pointer-events-none absolute start-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-ink-subtle"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="جستجوی نام یا کد ملی"
            aria-label="جستجوی نام یا کد ملی"
            className="h-11 rounded-(--ui-control-radius) ps-10"
          />
        </div>
      ) : null}

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar">
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {[0, 1, 2].map((row) => (
              <Skeleton key={row} className="h-14 w-full rounded-[var(--ui-control-radius)]" />
            ))}
          </div>
        ) : errorMessage ? (
          <ErrorState title="خواندن هنرجویان انجام نشد" message={errorMessage} onRetry={() => onRetry?.()} />
        ) : entries.length === 0 ? (
          <p className="rounded-[var(--ui-control-radius)] bg-muted/60 p-4 text-center type-body text-ink-subtle">{emptyMessage}</p>
        ) : (
          <div className="flex flex-col gap-2">
            {entries.map((entry) => (
              <StudentPickerRow
                key={entry.id}
                name={entry.name}
                selected={selectedIds.includes(entry.id)}
                onToggle={onToggle ? () => onToggle(entry.id) : undefined}
                href={hrefFor?.(entry.id)}
                onClick={onNavigate}
                trailing={entry.trailing}
              />
            ))}

            {isLoadingMore && hasMore ? <Skeleton className="h-14 w-full rounded-[var(--ui-control-radius)]" /> : null}
            {onLoadMore ? <LoadMoreSentinel disabled={!hasMore || isLoadingMore || Boolean(errorMessage)} onLoadMore={onLoadMore} /> : null}
          </div>
        )}
      </div>

      {children ? <div className="flex shrink-0 flex-col gap-3 group-data-[keyboard=true]:gap-2">{children}</div> : null}
    </div>
  );
}
