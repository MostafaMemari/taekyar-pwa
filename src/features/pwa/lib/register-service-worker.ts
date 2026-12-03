const SW_URL = "/sw.js";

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
    reloading = true;
    window.location.reload();
  };

  navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);

  void navigator.serviceWorker
    .register(SW_URL, { scope: "/", updateViaCache: "none" })
    .then((registration) => {
      if (disposed) return;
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
  };
}

export async function activateWaitingServiceWorker() {
  const registration = await navigator.serviceWorker.getRegistration();
  registration?.waiting?.postMessage({ type: "SKIP_WAITING" });
}
