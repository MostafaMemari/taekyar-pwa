export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice?: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type InstallPromptResult = "installed" | "cancelled" | "unavailable" | "failed";

export type InstallSnapshot = {
  canInstall: boolean;
  installed: boolean;
  iosGuide: boolean;
};

const STATE_KEY = "ty_install_prompt";
const LEGACY_DISMISSED_KEY = "ty_install_dismissed";
const PROMPT_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const DISMISS_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;
const DISPLAY_MODES = ["standalone", "minimal-ui", "fullscreen", "window-controls-overlay"];

type InstallState = {
  installed?: boolean;
  dismissedAt?: number;
  shownAt?: number;
};

type NavigatorWithInstall = Navigator & {
  install?: () => Promise<unknown>;
  standalone?: boolean;
  getInstalledRelatedApps?: () => Promise<unknown[]>;
};

const SERVER_SNAPSHOT: InstallSnapshot = { canInstall: false, installed: false, iosGuide: false };

let deferredInstallEvent: BeforeInstallPromptEvent | null = null;
let relatedAppInstalled = false;
let snapshot: InstallSnapshot = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

function readState(): InstallState {
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<InstallState>;
    return {
      ...(parsed.installed ? { installed: true } : {}),
      ...(typeof parsed.dismissedAt === "number" ? { dismissedAt: parsed.dismissedAt } : {}),
      ...(typeof parsed.shownAt === "number" ? { shownAt: parsed.shownAt } : {}),
    };
  } catch {
    return {};
  }
}

function writeState(patch: Partial<InstallState>) {
  try {
    window.localStorage.setItem(STATE_KEY, JSON.stringify({ ...readState(), ...patch }));
  } catch {}
}

function clearInstalledFlag() {
  try {
    const state = { ...readState() };
    if (!state.installed) return;
    delete state.installed;
    window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {}
}

export function isStandalone() {
  if (typeof window === "undefined") return false;
  if (DISPLAY_MODES.some((mode) => window.matchMedia(`(display-mode: ${mode})`).matches)) return true;
  return Boolean((navigator as NavigatorWithInstall).standalone);
}

export function isIosSafari() {
  if (typeof navigator === "undefined") return false;
  const { userAgent, maxTouchPoints } = navigator;
  const isIos = /iphone|ipad|ipod/i.test(userAgent) || (/macintosh/i.test(userAgent) && maxTouchPoints > 1);
  return isIos && !/(crios|fxios|edgios|opios)/i.test(userAgent);
}

function hasNativeInstall() {
  return typeof navigator !== "undefined" && typeof (navigator as NavigatorWithInstall).install === "function";
}

function computeSnapshot(): InstallSnapshot {
  const installed = isStandalone() || relatedAppInstalled || readState().installed === true;
  const iosGuide = !installed && isIosSafari();
  const canInstall = !installed && !iosGuide && (deferredInstallEvent !== null || hasNativeInstall());
  return { canInstall, installed, iosGuide };
}

function refresh() {
  if (typeof window === "undefined") return;
  const next = computeSnapshot();
  if (next.canInstall === snapshot.canInstall && next.installed === snapshot.installed && next.iosGuide === snapshot.iosGuide) {
    return;
  }
  snapshot = next;
  for (const listener of listeners) listener();
}

export function subscribeInstallState(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getInstallSnapshot() {
  return snapshot;
}

export function getServerInstallSnapshot() {
  return SERVER_SNAPSHOT;
}

export function canAutoPrompt() {
  if (typeof window === "undefined") return false;
  try {
    if (window.localStorage.getItem(LEGACY_DISMISSED_KEY) === "1") return false;
  } catch {}

  const state = readState();
  if (state.installed || isStandalone() || relatedAppInstalled) return false;

  const now = Date.now();
  if (state.dismissedAt !== undefined && now - state.dismissedAt < DISMISS_COOLDOWN_MS) return false;
  if (state.shownAt !== undefined && now - state.shownAt < PROMPT_COOLDOWN_MS) return false;
  return true;
}

export function recordPromptShown() {
  if (typeof window === "undefined") return;
  writeState({ shownAt: Date.now() });
}

export function recordPromptDismissed() {
  if (typeof window === "undefined") return;
  writeState({ dismissedAt: Date.now() });
}

export async function promptInstall(): Promise<InstallPromptResult> {
  if (typeof window === "undefined") return "unavailable";
  if (isStandalone() || relatedAppInstalled || readState().installed) return "installed";

  const nav = navigator as NavigatorWithInstall;
  if (typeof nav.install === "function") {
    try {
      await nav.install.call(navigator);
      writeState({ installed: true });
      deferredInstallEvent = null;
      refresh();
      return "installed";
    } catch (error) {
      return (error as { name?: string }).name === "AbortError" ? "cancelled" : "failed";
    }
  }

  const promptEvent = deferredInstallEvent;
  if (!promptEvent) return "unavailable";

  try {
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice?.catch(() => null);
    deferredInstallEvent = null;
    if (choice?.outcome === "accepted") {
      writeState({ installed: true });
      refresh();
      return "installed";
    }
    refresh();
    return "cancelled";
  } catch {
    return "failed";
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    clearInstalledFlag();
    deferredInstallEvent = event as BeforeInstallPromptEvent;
    refresh();
  });

  window.addEventListener("appinstalled", () => {
    writeState({ installed: true });
    deferredInstallEvent = null;
    refresh();
  });

  const relatedApps = (navigator as NavigatorWithInstall).getInstalledRelatedApps;
  if (typeof relatedApps === "function") {
    void relatedApps
      .call(navigator)
      .then((apps) => {
        if (apps.length === 0) return;
        relatedAppInstalled = true;
        refresh();
      })
      .catch(() => {});
  }

  refresh();
}
