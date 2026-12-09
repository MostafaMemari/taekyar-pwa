"use client";

import { type LucideIcon, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CreateFab({
  label,
  onClick,
  icon: Icon = Plus,
  disabled = false,
}: {
  label: string;
  onClick: () => void;
  icon?: LucideIcon;
  disabled?: boolean;
}) {
  return (
    <div className="fab-dock">
      <Button
        type="button"
        variant="brand"
        aria-haspopup="dialog"
        className="pointer-events-auto h-12 gap-2 rounded-full px-5 type-body-strong font-bold active:scale-95"
        onClick={onClick}
        disabled={disabled}
      >
        <Icon data-icon="inline-start" aria-hidden="true" />
        {label}
      </Button>
    </div>
  );
}
