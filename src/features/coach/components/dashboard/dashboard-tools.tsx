"use client";

import { Cake, ChevronDown, type LucideIcon, Scale } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { AgeCategoryTool } from "@/features/coach/components/dashboard/tools/age-category-tool";
import { WeightClassTool } from "@/features/coach/components/dashboard/tools/weight-class-tool";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { cn } from "@/lib/utils";

type ToolKey = "age" | "weight";

const TOOL_TILES: Record<ToolKey, string> = {
  age: "bg-info-soft text-info",
  weight: "bg-brand-50 text-accent-ink",
};

function ToolRow({
  icon: Icon,
  label,
  tone,
  open,
  onToggle,
}: {
  icon: LucideIcon;
  label: string;
  tone: ToolKey;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-start transition-colors active:bg-muted/60"
    >
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", TOOL_TILES[tone])}>
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 text-[13px] font-bold text-ink">{label}</span>
      <ChevronDown className={cn("size-4 shrink-0 text-ink-subtle transition-transform", open && "rotate-180")} aria-hidden="true" />
    </button>
  );
}

export function DashboardTools() {
  const [openTool, setOpenTool] = useState<ToolKey | null>(null);

  return (
    <section>
      <SectionHeading title="ابزارها" />
      <Card className="gap-0 overflow-hidden p-0">
        <ToolRow
          icon={Cake}
          label="رده سنی هنرجو"
          tone="age"
          open={openTool === "age"}
          onToggle={() => setOpenTool(openTool === "age" ? null : "age")}
        />
        {openTool === "age" ? (
          <div className="border-t border-[var(--line-2)]">
            <AgeCategoryTool />
          </div>
        ) : null}

        <ToolRow
          icon={Scale}
          label="رده وزنی مسابقه"
          tone="weight"
          open={openTool === "weight"}
          onToggle={() => setOpenTool(openTool === "weight" ? null : "weight")}
        />
        {openTool === "weight" ? (
          <div className="border-t border-[var(--line-2)]">
            <WeightClassTool />
          </div>
        ) : null}
      </Card>
    </section>
  );
}
