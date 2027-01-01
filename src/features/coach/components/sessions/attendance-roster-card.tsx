"use client";

import { NotebookPen, StickyNote, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PersonAvatar } from "@/features/coach/components/person-avatar";
import type { AttendanceStatus } from "@/features/coach/types";
import { AttendanceStatusControl } from "./attendance-status-control";

export function AttendanceRosterCard({
  name,
  isGuest = false,
  status,
  note,
  onStatusChange,
  onNoteOpen,
  onRemove,
}: {
  name: string;
  isGuest?: boolean;
  status: AttendanceStatus;
  note?: string;
  onStatusChange: (status: AttendanceStatus) => void;
  onNoteOpen: () => void;
  onRemove?: () => void;
}) {
  const hasNote = Boolean(note?.trim());

  return (
    <Card className="gap-0 p-3">
      <div className="flex items-center gap-2.5">
        <PersonAvatar name={name} className="size-8" fallbackClassName="text-[length:var(--text-caption)]" />
        <b className="min-w-0 flex-1 truncate type-body-strong text-ink-body">{name}</b>

        {isGuest && onRemove ? (
          <Button
            bare
            type="button"
            aria-label={`حذف ${name} از مهمان ها`}
            onClick={onRemove}
            className="relative flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-muted px-2.5 type-caption font-bold text-ink-muted transition-colors after:absolute after:inset-x-0 after:-inset-y-1.5 hover:bg-danger-soft hover:text-danger"
          >
            مهمان
            <X className="size-3" aria-hidden="true" />
          </Button>
        ) : null}

        {hasNote ? null : (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`نوشتن توضیح برای ${name}`}
            aria-haspopup="dialog"
            onClick={onNoteOpen}
            className="relative h-8 shrink-0 gap-1 rounded-full bg-muted px-2.5 type-caption font-bold text-ink-muted after:absolute after:inset-x-0 after:-inset-y-1.5 hover:bg-muted hover:text-ink-body"
          >
            <StickyNote data-icon="inline-start" aria-hidden="true" />
            توضیح
          </Button>
        )}
      </div>

      <AttendanceStatusControl name={name} value={status} onChange={onStatusChange} />

      {hasNote ? (
        <Button
          type="button"
          variant="ghost"
          aria-haspopup="dialog"
          onClick={onNoteOpen}
          className="mt-2 flex h-auto w-full items-start justify-start gap-1.5 whitespace-normal rounded-(--ui-control-radius) bg-info-soft/50 px-2.5 py-1.5 text-start type-caption font-bold text-info hover:bg-info-soft hover:text-info"
        >
          <NotebookPen className="mt-px size-3.5 shrink-0" aria-hidden="true" />
          <span className="line-clamp-2 min-w-0 flex-1 break-words">{note}</span>
        </Button>
      ) : null}
    </Card>
  );
}
