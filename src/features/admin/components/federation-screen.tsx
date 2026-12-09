"use client";

import { Download, Globe, RefreshCw } from "lucide-react";
import { useState } from "react";
import { AdminMenuCard } from "@/features/admin/components/admin-menu-card";
import { FederationImportJobStatus } from "@/features/admin/components/federation-import-job-status";
import { FederationImportSheet } from "@/features/admin/components/federation-import-sheet";
import { FederationSyncSheet } from "@/features/admin/components/federation-sync-sheet";
import { useImportCoachStudents } from "@/features/admin/hooks/use-federation-mutations";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { cn } from "@/lib/utils";

const ACTIONS = [
  {
    key: "import",
    title: "ورود هنرجویان مربی",
    description: "ثبت هنرجوها از سامانه فدراسیون",
    icon: Download,
    tile: "bg-success-soft text-success",
  },
  {
    key: "sync",
    title: "همگام سازی هنرجویان",
    description: "به روزرسانی کمربند و پروفایل با فدراسیون",
    icon: RefreshCw,
    tile: "bg-info-soft text-info",
  },
] as const;

export function FederationScreen() {
  const [openAction, setOpenAction] = useState<"import" | "sync" | null>(null);
  const importAction = useImportCoachStudents();

  return (
    <main>
      <CoachBand className={PAGE_ENTER}>
        <CoachBandBar title="فدراسیون" icon={Globe} backHref="/admin" bell={false} />
      </CoachBand>

      <CoachSheet className={cn("flex flex-col gap-2.5 pb-10", PAGE_ENTER)}>
        {importAction.storageReady && importAction.jobs.length > 0 ? (
          <section className="mb-1">
            <SectionHeading title="وضعیت job های فدراسیون" />
            <div className="flex flex-col gap-2.5">
              {importAction.jobs.map((job) => (
                <FederationImportJobStatus key={job.jobId} jobId={job.jobId} />
              ))}
            </div>
          </section>
        ) : null}

        {ACTIONS.map((action) => (
          <AdminMenuCard
            key={action.key}
            icon={action.icon}
            title={action.title}
            description={action.description}
            tile={action.tile}
            onClick={() => setOpenAction(action.key)}
          />
        ))}
      </CoachSheet>

      <FederationImportSheet
        open={openAction === "import"}
        onOpenChange={(open) => setOpenAction(open ? "import" : null)}
        importAction={importAction}
      />
      <FederationSyncSheet open={openAction === "sync"} onOpenChange={(open) => setOpenAction(open ? "sync" : null)} />
    </main>
  );
}
