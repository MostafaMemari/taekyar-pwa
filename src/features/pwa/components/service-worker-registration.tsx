"use client";

import { useEffect } from "react";
import { toast } from "@/components/ding-toaster";
import { activateWaitingServiceWorker, registerServiceWorker } from "@/features/pwa/lib/register-service-worker";

const UPDATE_TOAST_ID = "pwa-update";
const DISMISSED_KEY = "ty_sw_update_dismissed";
const ACTIVATED_KEY = "ty_sw_activated";
const COOLDOWN_MS = 24 * 60 * 60 * 1000;

type DismissedUpdate = {
  hash: string;
  at: number;
};

function readDismissedUpdate(): DismissedUpdate | null {
  try {
    const raw = window.localStorage.getItem(DISMISSED_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<DismissedUpdate>;
    return typeof parsed.at === "number" ? { hash: typeof parsed.hash === "string" ? parsed.hash : "", at: parsed.at } : null;
  } catch {
    return null;
  }
}

// The bytes the server currently serves as sw.js are the build identity: the precache revisions
// embedded in them change whenever any asset changes, so the digest changes with every real build.
let buildHashPromise: Promise<string | null> | null = null;

function currentBuildHash(): Promise<string | null> {
  buildHashPromise ??= (async () => {
    try {
      if (!window.crypto?.subtle) return null;

      const response = await fetch("/sw.js", { cache: "no-store" });
      if (!response.ok) return null;

      const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(await response.text()));
      return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    } catch {
      return null;
    }
  })();

  return buildHashPromise;
}

export function ServiceWorkerRegistration() {
  useEffect(() => {
    let notified = false;

    const handleUpdateClick = async () => {
      const activated = await activateWaitingServiceWorker();

      if (!activated) {
        // No announcement, no reload: put the toast back so the user can retry the update.
        notified = false;
        void notifyUpdateReady();
        return;
      }

      try {
        window.localStorage.setItem(ACTIVATED_KEY, String(Date.now()));
      } catch {
        // Other tabs hear about the activation on their next update check instead.
      }

      window.location.reload();
    };

    const notifyUpdateReady = async () => {
      if (notified) return;

      const hash = await currentBuildHash();
      const dismissed = readDismissedUpdate();

      // Same build dismissed within 24h stays quiet everywhere; a different build hash shows again at once.
      const dismissedForThisBuild =
        dismissed !== null && Date.now() - dismissed.at < COOLDOWN_MS && (!hash || !dismissed.hash || dismissed.hash === hash);
      if (dismissedForThisBuild) {
        buildHashPromise = null; // let a later updatefound in this tab re-read the served sw.js
        return;
      }

      notified = true;
      toast.info("نسخه جدید تک یار آماده است", {
        id: UPDATE_TOAST_ID,
        description: "برای دریافت تغییرات، برنامه را به روزرسانی کنید",
        duration: 0,
        action: {
          label: "به روزرسانی",
          onClick: () => {
            void handleUpdateClick();
          },
        },
        secondary: {
          label: "بعدا",
          onClick: () => {
            try {
              const value: DismissedUpdate = { hash: hash ?? "", at: Date.now() };
              window.localStorage.setItem(DISMISSED_KEY, JSON.stringify(value));
            } catch {
              // Without storage the toast returns next visit; the session still hides it via `notified`.
            }

            // Allow a later build in this same session to notify again; the 24h record above still suppresses this build.
            notified = false;
            buildHashPromise = null;
          },
        },
      });
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === DISMISSED_KEY) {
        notified = false;
        buildHashPromise = null;
        toast.dismiss(UPDATE_TOAST_ID);
        return;
      }

      if (event.key === ACTIVATED_KEY) {
        notified = true;
        toast.info("نسخه جدید تک یار منتشر شد", {
          id: UPDATE_TOAST_ID,
          description: "برای استفاده از نسخه جدید، صفحه را تازه کنید",
          duration: 0,
          action: {
            label: "بارگذاری مجدد",
            onClick: () => {
              window.location.reload();
            },
          },
        });
      }
    };

    window.addEventListener("storage", handleStorage);
    const unregister = registerServiceWorker({
      onUpdateReady: () => {
        void notifyUpdateReady();
      },
    });

    return () => {
      window.removeEventListener("storage", handleStorage);
      unregister();
    };
  }, []);

  return null;
}
