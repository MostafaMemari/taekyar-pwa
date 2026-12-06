const SW_URL = "/sw.js";
const INITIATOR_KEY = "ty_sw_initiator";
const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;
const ACTIVATION_TIMEOUT_MS = 5000;

export function registerServiceWorker({ onUpdateReady }: { onUpdateReady: () => void }) {
  if (!("serviceWorker" in navigator)) return () => {};

  if (process.env.NODE_ENV !== "production") {
    void navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const registration of registrations) void registration.unregister();
    });
    return () => {};
  }

  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  let disposed = false;

  const handleControllerChange = () => {
    if (!hadController || reloading) return;

    // Only the tab that asked for activation reloads itself; other tabs keep their old worker and bundle.
    try {
      if (window.sessionStorage.getItem(INITIATOR_KEY) !== "1") return;
    } catch {
      return;
    }

    reloading = true;
    window.location.reload();
  };

  navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);

  let registrationRef: ServiceWorkerRegistration | null = null;
  let lastUpdateCheck = Date.now();

  const handleVisibilityChange = () => {
    if (document.visibilityState !== "visible" || !registrationRef) return;

    const now = Date.now();
    if (now - lastUpdateCheck < UPDATE_CHECK_INTERVAL_MS) return;

    lastUpdateCheck = now;
    void registrationRef.update().catch(() => {});
  };

  document.addEventListener("visibilitychange", handleVisibilityChange);

  void navigator.serviceWorker
    .register(SW_URL, { scope: "/", updateViaCache: "none" })
    .then((registration) => {
      if (disposed) return;
      registrationRef = registration;
      if (registration.waiting) onUpdateReady();

      registration.addEventListener("updatefound", () => {
        const installing = registration.installing;
        if (!installing) return;

        installing.addEventListener("statechange", () => {
          if (installing.state === "installed" && navigator.serviceWorker.controller) onUpdateReady();
        });
      });
    })
    .catch(() => {});

  return () => {
    disposed = true;
    navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  };
}

export async function activateWaitingServiceWorker(): Promise<boolean> {
  try {
    window.sessionStorage.setItem(INITIATOR_KEY, "1");
  } catch {
    // A reload right after activation is the fallback path even without the marker.
  }

  const registration = await navigator.serviceWorker.getRegistration();
  const waiting = registration?.waiting;

  // Another tab already activated it: this tab may reload onto the newer active worker.
  if (!waiting) return Boolean(registration?.active && navigator.serviceWorker.controller !== registration.active);

  return new Promise<boolean>((resolve) => {
    let settled = false;

    const finish = (activated: boolean) => {
      if (settled) return;
      settled = true;
      waiting.removeEventListener("statechange", handleStateChange);
      window.clearTimeout(timer);
      resolve(activated);
    };

    const handleStateChange = (event: Event) => {
      if ((event.target as ServiceWorker).state === "activated") finish(true);
    };

    const timer = window.setTimeout(() => finish(false), ACTIVATION_TIMEOUT_MS);

    waiting.addEventListener("statechange", handleStateChange);
    waiting.postMessage({ type: "SKIP_WAITING" });
  });
}
