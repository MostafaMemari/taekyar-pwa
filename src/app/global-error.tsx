"use client";

import { RefreshCw } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

const GLOBAL_ERROR_CSS = `
  @font-face {
    font-family: "Vazirmatn";
    src: url("/fonts/vazirmatn/Vazirmatn-Regular.woff2") format("woff2");
    font-weight: 400;
    font-style: normal;
    font-display: swap;
  }
  @font-face {
    font-family: "Vazirmatn";
    src: url("/fonts/vazirmatn/Vazirmatn-Bold.woff2") format("woff2");
    font-weight: 700;
    font-style: normal;
    font-display: swap;
  }
  * { box-sizing: border-box; }
  body { margin: 0; }
  .tekyar-global-error {
    --ge-bg: rgb(247 248 250);
    --ge-card: rgb(255 255 255);
    --ge-line: rgb(228 230 235);
    --ge-ink: rgb(23 25 31);
    --ge-muted: rgb(88 93 104);
    --ge-soft: rgb(255 240 245);
    --ge-brand: rgb(206 0 79);
    min-height: 100dvh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: var(--ge-bg);
    color: var(--ge-ink);
    font-family: "Vazirmatn", Tahoma, system-ui, sans-serif;
  }
  @media (prefers-color-scheme: dark) {
    .tekyar-global-error {
      --ge-bg: rgb(0 0 0);
      --ge-card: rgb(24 24 27);
      --ge-line: rgb(48 48 54);
      --ge-ink: rgb(245 245 247);
      --ge-muted: rgb(168 172 182);
      --ge-soft: rgb(58 12 28);
    }
  }
  .tekyar-global-error-card {
    width: 100%;
    max-width: 420px;
    padding: 28px 24px;
    border: 1px solid var(--ge-line);
    border-radius: 18px;
    background: var(--ge-card);
    text-align: center;
    box-shadow: 0 12px 32px -24px rgb(16 18 26 / 0.55);
  }
  .tekyar-global-error-icon {
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    margin: 0 auto 12px;
    border-radius: 14px;
    background: var(--ge-soft);
    color: var(--ge-brand);
    font-size: 24px;
    font-weight: 700;
  }
  .tekyar-global-error-title {
    margin: 0;
    font-size: 21px;
    font-weight: 700;
  }
  .tekyar-global-error-text {
    margin: 8px 0 0;
    color: var(--ge-muted);
    font-size: 13px;
    line-height: 1.9;
  }
  .tekyar-global-error-actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 20px;
  }
  .tekyar-global-error-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    height: 44px;
    border: 0;
    border-radius: 12px;
    background: var(--ge-brand);
    color: rgb(255 255 255);
    font-family: inherit;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
  }
  .tekyar-global-error-button:hover { filter: brightness(0.95); }
  .tekyar-global-error-button:active { transform: translateY(1px); }
  .tekyar-global-error-button:focus-visible { outline: 2px solid var(--ge-brand); outline-offset: 2px; }
  .tekyar-global-error-button svg { width: 18px; height: 18px; flex-shrink: 0; }
  .tekyar-global-error-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 44px;
    border: 1px solid var(--ge-line);
    border-radius: 12px;
    color: var(--ge-ink);
    font-size: 13px;
    font-weight: 700;
    text-decoration: none;
  }
  .tekyar-global-error-link:hover { background: var(--ge-bg); }
  .tekyar-global-error-link:focus-visible { outline: 2px solid var(--ge-brand); outline-offset: 2px; }
`;

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="fa" dir="rtl">
      <head>
        <title>خطای برنامه | تک یار</title>
        <style>{GLOBAL_ERROR_CSS}</style>
      </head>
      <body>
        <main className="tekyar-global-error">
          <section className="tekyar-global-error-card" role="alert">
            <div className="tekyar-global-error-icon" aria-hidden="true">
              !
            </div>
            <h1 className="tekyar-global-error-title">مشکلی پیش آمد</h1>
            <p className="tekyar-global-error-text">در اجرای برنامه خطایی رخ داد. می توانید دوباره تلاش کنید یا به صفحه اصلی برگردید</p>
            <div className="tekyar-global-error-actions">
              <Button bare type="button" className="tekyar-global-error-button" onClick={() => retry()}>
                <RefreshCw aria-hidden="true" />
                تلاش دوباره
              </Button>
              <a href="/" className="tekyar-global-error-link">
                بازگشت به صفحه اصلی
              </a>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
