export {};

declare global {
  interface Window {
    __setKeyboard: (keyboardHeight: number) => void;
    __startSampling: (durationMs: number) => void;
    __samples: number[];
  }
}
