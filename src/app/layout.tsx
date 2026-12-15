import type { Metadata, Viewport } from "next";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { DingToaster } from "@/components/ding-toaster";
import { SkipLink } from "@/components/shared/skip-link";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { InstallAppPrompt } from "@/features/pwa/components/install-app-prompt";
import { OfflineBanner } from "@/features/pwa/components/offline-banner";
import { ServiceWorkerRegistration } from "@/features/pwa/components/service-worker-registration";
import { META_THEME_COLORS, THEME_INIT_SOURCE } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "تک یار | سامانه مدیریت باشگاه تکواندو",
    template: "%s | تک یار",
  },
  description: "همراهِ مربیان و هنرجویان تکواندو، از ثبت نام و حضور و غیاب تا پایش کمربندها و آموزش پومسه",
  applicationName: "تک یار",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icons/app-icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", type: "image/png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "تک یار",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: META_THEME_COLORS.light,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body className="min-h-full antialiased">
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SOURCE }} />
        <SkipLink />
        <NuqsAdapter>
          <ThemeProvider>
            <div id="main-content" tabIndex={-1} className="outline-none">
              {children}
            </div>
          </ThemeProvider>
          <OfflineBanner />
          <ServiceWorkerRegistration />
          <InstallAppPrompt />
          <DingToaster />
        </NuqsAdapter>
      </body>
    </html>
  );
}
