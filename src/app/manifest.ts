import type { MetadataRoute } from "next";
import { META_THEME_COLORS } from "@/lib/theme";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "تک یار | سامانه مدیریت باشگاه تکواندو",
    short_name: "تک یار",
    description: "همراه مربیان و هنرجویان تکواندو، از ثبت نام و حضور و غیاب تا پایش کمربندها و آموزش پومسه",
    lang: "fa",
    dir: "rtl",
    start_url: "/",
    scope: "/",
    display: "standalone",
    related_applications: [
      {
        platform: "webapp",
        url: "https://app.taekyar.ir/manifest.webmanifest",
      },
    ],
    background_color: META_THEME_COLORS.dark,
    theme_color: META_THEME_COLORS.dark,
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/app-icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
