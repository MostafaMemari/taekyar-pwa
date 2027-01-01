"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { logoutSession } from "@/features/auth/api";

export function LogoutButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const onClick = async () => {
    setPending(true);
    try {
      await logoutSession();
      router.replace("/login");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="h-12 w-full justify-start gap-3 rounded-none bg-clip-border px-4 type-body-strong font-bold text-destructive hover:bg-danger-soft hover:text-danger"
      >
        <LogOut aria-hidden="true" />
        <span>خروج از حساب</span>
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="mx-auto w-full max-w-md gap-3 rounded-t-(--ui-sheet-radius) px-5 pt-2 pb-[max(18px,env(safe-area-inset-bottom))]"
        >
          <div className="mx-auto h-1 w-10 shrink-0 rounded-full bg-muted-foreground/25" aria-hidden="true" />

          <SheetHeader className="gap-1 p-0">
            <SheetTitle className="text-ink">خروج از حساب</SheetTitle>
            <SheetDescription className="text-ink-subtle">برای ورود دوباره به تایید شماره موبایل نیاز دارید</SheetDescription>
          </SheetHeader>

          <SheetActions onSecondary={() => setOpen(false)} secondaryDisabled={pending}>
            <Button
              variant="brand"
              className="h-11 flex-[2] rounded-(--ui-control-radius) type-body-strong font-bold"
              onClick={() => void onClick()}
              loading={pending}
            >
              {pending ? "در حال خروج..." : "خروج از حساب"}
            </Button>
          </SheetActions>
        </SheetContent>
      </Sheet>
    </>
  );
}
