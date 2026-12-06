"use client";

import { Cake, type LucideIcon, Scale, Wrench } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { AgeCategoryTool } from "@/features/coach/components/dashboard/tools/age-category-tool";
import { WeightClassTool } from "@/features/coach/components/dashboard/tools/weight-class-tool";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { cn } from "@/lib/utils";

type ToolKey = "age" | "weight";

const TOOL_TILES: Record<ToolKey, string> = {
  age: "bg-info-soft text-info",
  weight: "bg-brand-50 text-accent-ink",
};

function ToolTrigger({ icon: Icon, label, tone }: { icon: LucideIcon; label: string; tone: ToolKey }) {
  return (
    <span className="flex items-center gap-3">
      <span className={`grid size-9 shrink-0 place-items-center rounded-(--ui-control-radius) ${TOOL_TILES[tone]}`}>
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 truncate text-[13px] font-bold text-ink">{label}</span>
    </span>
  );
}

export function ToolsScreen() {
  return (
    <>
      <CoachBand className={PAGE_ENTER}>
        <CoachBandBar title="ابزارها" icon={Wrench} />
      </CoachBand>

      <CoachSheet className={cn("pb-44", PAGE_ENTER)}>
        <Card className="gap-0 overflow-hidden p-0">
          <Accordion className="gap-0">
            <AccordionItem className="border-[var(--line-2)]">
              <AccordionTrigger className="items-center gap-0 px-4 py-3 text-start hover:no-underline">
                <ToolTrigger icon={Cake} label="رده سنی هنرجو" tone="age" />
              </AccordionTrigger>
              <AccordionContent className="pb-0">
                <AgeCategoryTool />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem className="border-[var(--line-2)]">
              <AccordionTrigger className="items-center gap-0 px-4 py-3 text-start hover:no-underline">
                <ToolTrigger icon={Scale} label="رده وزنی مسابقه" tone="weight" />
              </AccordionTrigger>
              <AccordionContent className="pb-0">
                <WeightClassTool />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Card>
      </CoachSheet>
    </>
  );
}
