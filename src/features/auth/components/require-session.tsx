"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { LogoMark } from "@/components/shared/taekyar-mark";
import { Button } from "@/components/ui/button";
import { ensureAccessToken } from "@/features/auth/api";
import { getSession, HOME_BY_ROLE, type SessionRole } from "@/features/auth/session";
import { ApiError } from "@/lib/api/client";

export function RequireSession({ forRole, children }: { forRole?: SessionRole; children: ReactNode }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    void attempt; // the retry button bumps this to re-run the check
    let active = true;

    ensureAccessToken()
      .then(() => {
        if (!active) return;

        const role = getSession()?.role;
        if (forRole && role !== forRole) {
          router.replace(role ? HOME_BY_ROLE[role] : "/login");
          return;
        }

        setAllowed(true);
      })
      .catch((error) => {
        if (!active) return;

        // A transient failure keeps the saved session; only a real 401 means login is needed.
        if (error instanceof ApiError && error.status === 401) router.replace("/login");
        else setFailed(true);
      });

    return () => {
      active = false;
    };
  }, [router, forRole, attempt]);

  if (!allowed && failed) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <div className="flex flex-col items-center gap-3 px-5 text-center">
          <p className="text-[13px] font-semibold text-ink">اتصال به سرور برقرار نشد</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setFailed(false);
              setAttempt((value) => value + 1);
            }}
          >
            تلاش دوباره
          </Button>
        </div>
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <LogoMark className="size-14 rounded-(--ui-card-radius) motion-safe:animate-pulse" />
      </div>
    );
  }
  return children;
}
