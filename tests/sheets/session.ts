import type { Page } from "@playwright/test";

export async function seedCoachSession(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem("taekyar.auth.session", JSON.stringify({ userId: "coach-1", role: "COACH", sessionId: "sess-1" }));
  });
}

export async function installViewportMock(page: Page) {
  await page.addInitScript(() => {
    type Listener = (event: { target: unknown }) => void;
    type FakeViewport = {
      _height: number;
      readonly height: number;
      width: number;
      offsetTop: number;
      offsetLeft: number;
      pageTop: number;
      pageLeft: number;
      scale: number;
      addEventListener: (type: string, listener: Listener) => void;
      removeEventListener: (type: string, listener: Listener) => void;
      dispatch: (type: string) => void;
    };

    const listeners = new Map<string, Listener[]>();
    const fake: FakeViewport = {
      _height: window.innerHeight,
      get height() {
        return this._height;
      },
      width: 390,
      offsetTop: 0,
      offsetLeft: 0,
      pageTop: 0,
      pageLeft: 0,
      scale: 1,
      addEventListener(type, listener) {
        listeners.set(type, [...(listeners.get(type) ?? []), listener]);
      },
      removeEventListener(type, listener) {
        listeners.set(
          type,
          (listeners.get(type) ?? []).filter((entry) => entry !== listener),
        );
      },
      dispatch(type) {
        for (const listener of (listeners.get(type) ?? []).slice()) listener({ target: fake });
      },
    };

    Object.defineProperty(window, "visualViewport", { configurable: true, get: () => fake });
    window.__setKeyboard = (keyboardHeight) => {
      fake._height = window.innerHeight - keyboardHeight;
      fake.dispatch("resize");
    };
    window.__startSampling = (durationMs) => {
      window.__samples = [];
      const started = performance.now();
      const tick = () => {
        const dialog = document.querySelector('[role="dialog"]');
        if (dialog) window.__samples.push(Math.round(dialog.getBoundingClientRect().height));
        if (performance.now() - started < durationMs) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
  });
}
