"use client";

import { useEffect } from "react";
import { toast } from "@/components/ding-toaster";
import { activateWaitingServiceWorker, registerServiceWorker } from "@/features/pwa/lib/register-service-worker";

const UPDATE_TOAST_ID = "pwa-update";
const ACTIVATED_KEY = "ty_sw_activated";
const UPDATE_TOAST_DURATION_MS = 10_000;

export function ServiceWorkerRegistration() {
  useEffect(() => {
    let notified = false;

    const handleUpdateClick = async () => {
      const activated = await activateWaitingServiceWorker();

      if (!activated) {
        notified = false;
        notifyUpdateReady();
        return;
      }

      try {
        window.localStorage.setItem(ACTIVATED_KEY, String(Date.now()));
      } catch {}

      window.location.reload();
    };

    const notifyUpdateReady = () => {
      if (notified) return;

      notified = true;
      toast.info("نسخه جدید تک یار آماده است", {
        id: UPDATE_TOAST_ID,
        description: "برای دریافت تغییرات، به روزرسانی کنید",
        duration: UPDATE_TOAST_DURATION_MS,
        action: {
          label: "به روزرسانی",
          onClick: () => {
            void handleUpdateClick();
          },
        },
      });
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== ACTIVATED_KEY) return;

      notified = true;
      toast.info("نسخه جدید تک یار منتشر شد", {
        id: UPDATE_TOAST_ID,
        description: "برای استفاده از نسخه جدید، صفحه را تازه کنید",
        duration: UPDATE_TOAST_DURATION_MS,
        action: {
          label: "بارگذاری مجدد",
          onClick: () => {
            window.location.reload();
          },
        },
      });
    };

    window.addEventListener("storage", handleStorage);
    const unregister = registerServiceWorker({
      onUpdateReady: notifyUpdateReady,
    });

    return () => {
      window.removeEventListener("storage", handleStorage);
      unregister();
    };
  }, []);

  return null;
}
