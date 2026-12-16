"use client";

import { useCallback, useSyncExternalStore } from "react";
import { toast } from "@/components/ding-toaster";
import {
  getInstallSnapshot,
  getServerInstallSnapshot,
  isIosSafari,
  isStandalone,
  promptInstall,
  recordPromptDismissed,
  recordPromptShown,
  subscribeInstallState,
} from "@/features/pwa/lib/install-state";

const IOS_GUIDE_TOAST_ID = "pwa-install-ios";
const IOS_GUIDE_DURATION_MS = 10_000;

export function useInstallApp() {
  const snapshot = useSyncExternalStore(subscribeInstallState, getInstallSnapshot, getServerInstallSnapshot);

  const install = useCallback(async () => {
    if (isIosSafari() && !isStandalone()) {
      recordPromptShown();
      toast.info("نصب تک یار روی آیفون", {
        id: IOS_GUIDE_TOAST_ID,
        description: "در سافاری دکمه اشتراک گذاری را بزنید و «افزودن به صفحه اصلی» را انتخاب کنید",
        duration: IOS_GUIDE_DURATION_MS,
        action: {
          label: "متوجه شدم",
          onClick: () => {
            recordPromptDismissed();
          },
        },
      });
      return;
    }

    const result = await promptInstall();
    if (result === "failed") toast.error("نصب برنامه انجام نشد");
  }, []);

  return { ...snapshot, install };
}
