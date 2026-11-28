"use client";

import { Loader2, Pencil, Power, PowerOff, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { CoachActionMenu } from "@/features/coach/components/coach-action-menu";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { useChangeClubStatus, useDeleteClub } from "@/features/coach/hooks/use-club-mutations";
import type { ClubRecord } from "@/features/coach/lib/club-api";
import { ApiError, apiErrorMessage } from "@/lib/api/client";

export function ClubDetailActions({
  club,
  menuOpen,
  onMenuOpenChange,
  onEdit,
}: {
  club: ClubRecord;
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
  // Opens the edit sheet hosted by the detail screen.
  onEdit: () => void;
}) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const deleteClub = useDeleteClub();
  const changeStatus = useChangeClubStatus();

  const openDelete = () => {
    onMenuOpenChange(false);
    deleteClub.reset();
    setDeleteOpen(true);
  };

  const openStatusConfirm = () => {
    onMenuOpenChange(false);
    changeStatus.reset();
    setStatusOpen(true);
  };

  const applyDelete = async () => {
    try {
      await deleteClub.trigger(club.id);
      setDeleteOpen(false);
      toast.success("باشگاه حذف شد");
      router.push("/coach/clubs");
    } catch (requestError) {
      // The sheet renders the failure inline, so a ding would just duplicate it.
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
    }
  };

  const applyStatusChange = async () => {
    try {
      await changeStatus.trigger({ id: club.id, isActive: !club.isActive });
      toast.success(club.isActive ? "باشگاه غیرفعال شد" : "باشگاه فعال شد");
      setStatusOpen(false);
    } catch (requestError) {
      // The sheet renders the failure inline, so a ding would just duplicate it.
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
    }
  };

  const deletePending = deleteClub.isMutating;
  const deleteError = deleteClub.error ? apiErrorMessage(deleteClub.error) : "";
  const statusPending = changeStatus.isMutating;
  const statusError = changeStatus.error ? apiErrorMessage(changeStatus.error) : "";

  return (
    <>
      <SheetFrame open={menuOpen} onOpenChange={onMenuOpenChange} title="عملیات باشگاه" description={`عملیات قابل انجام برای ${club.name}`}>
        <CoachActionMenu
          items={[
            {
              icon: Pencil,
              label: "ویرایش باشگاه",
              onSelect: () => {
                onMenuOpenChange(false);
                onEdit();
              },
            },
            {
              icon: club.isActive ? PowerOff : Power,
              label: club.isActive ? "غیرفعال کردن باشگاه" : "فعال کردن باشگاه",
              tone: club.isActive ? "danger" : "default",
              onSelect: openStatusConfirm,
            },
            { icon: Trash2, label: "حذف باشگاه", tone: "danger", onSelect: openDelete },
          ]}
        />
      </SheetFrame>

      <SheetFrame
        open={statusOpen}
        onOpenChange={setStatusOpen}
        title={club.isActive ? "غیرفعال کردن باشگاه" : "فعال کردن باشگاه"}
        description="تایید تغییر وضعیت باشگاه"
      >
        <p className="rounded-xl bg-muted/60 p-3 text-[12px] leading-5 text-ink-muted">
          {club.isActive
            ? `با غیرفعال کردن ${club.name}، ثبت کلاس، هنرجو و شهریه جدید در آن مسدود می شود. کلاس ها و اعضای فعلی باقی می مانند و این کار قابل بازگشت است`
            : `${club.name} دوباره فعال می شود و ثبت کلاس، هنرجو و شهریه از سر گرفته می شود`}
        </p>

        {statusError ? <p className="pt-2 text-[12px] font-bold leading-5 text-danger">{statusError}</p> : null}

        <SheetActions onSecondary={() => setStatusOpen(false)} secondaryDisabled={statusPending}>
          <Button
            variant={club.isActive ? "destructive" : "brand"}
            className="h-11 flex-[2] rounded-xl text-[12px] font-bold"
            onClick={() => void applyStatusChange()}
            disabled={statusPending}
          >
            {statusPending ? <Loader2 data-icon="inline-start" className="animate-spin" aria-hidden="true" /> : null}
            {statusPending ? "در حال ذخیره..." : club.isActive ? "غیرفعال کردن" : "فعال کردن"}
          </Button>
        </SheetActions>
      </SheetFrame>

      <SheetFrame open={deleteOpen} onOpenChange={setDeleteOpen} title="حذف باشگاه" description="تایید حذف باشگاه">
        <p className="rounded-xl bg-danger-soft/60 p-3 text-[12px] leading-5 text-ink-muted">
          با حذف {club.name}، همه کلاس ها و اعضای آن حذف می شوند. باشگاهی که پرداخت یا سابقه حضور و غیاب داشته باشد حذف نمی شود
        </p>

        {deleteError ? <p className="pt-2 text-[12px] font-bold leading-5 text-danger">{deleteError}</p> : null}

        <SheetActions onSecondary={() => setDeleteOpen(false)} secondaryDisabled={deletePending}>
          <Button
            variant="destructive"
            className="h-11 flex-[2] rounded-xl text-[12px] font-bold"
            onClick={() => void applyDelete()}
            disabled={deletePending}
          >
            {deletePending ? <Loader2 data-icon="inline-start" className="animate-spin" aria-hidden="true" /> : null}
            {deletePending ? "در حال حذف..." : "حذف باشگاه"}
          </Button>
        </SheetActions>
      </SheetFrame>
    </>
  );
}
