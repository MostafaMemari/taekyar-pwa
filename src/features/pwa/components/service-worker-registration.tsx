"use client";

import { useEffect } from "react";
import { toast } from "@/components/ding-toaster";
import { activateWaitingServiceWorker, registerServiceWorker } from "@/features/pwa/lib/register-service-worker";

const UPDATE_TOAST_ID = "pwa-update";

export function ServiceWorkerRegistration() {
  useEffect(() => {
    let notified = false;

    const notifyUpdateReady = () => {
      if (notified) return;
      notified = true;

      toast.info("نسخه جدید تک یار آماده است", {
        id: UPDATE_TOAST_ID,
        description: "برای دریافت تغییرات، برنامه را به روزرسانی کنید",
        duration: 0,
        action: {
          label: "به روزرسانی",
          onClick: () => {
            void activateWaitingServiceWorker();
          },
        },
      });
    };

    return registerServiceWorker({ onUpdateReady: notifyUpdateReady });
  }, []);

  return null;
}
