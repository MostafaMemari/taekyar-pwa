/// <reference lib="webworker" />
import {
  CacheFirst,
  type CacheWillUpdateCallbackParam,
  ExpirationPlugin,
  NetworkOnly,
  type PrecacheEntry,
  Serwist,
  type SerwistGlobalConfig,
} from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const DAY = 24 * 60 * 60;

const neverCachePrivateResponses = {
  cacheWillUpdate: async ({ request, response }: CacheWillUpdateCallbackParam) => {
    if (request.headers.has("authorization")) return undefined;
    if (response.status !== 200) return undefined;

    const { headers } = response;
    if (headers.has("set-cookie")) return undefined;

    const cacheControl = headers.get("cache-control")?.toLowerCase() ?? "";
    if (cacheControl.includes("no-store") || cacheControl.includes("private")) return undefined;
    if ((headers.get("vary") ?? "").toLowerCase().includes("cookie")) return undefined;

    return response;
  },
};

const staticAssets = new CacheFirst({
  cacheName: "static-assets",
  plugins: [neverCachePrivateResponses, new ExpirationPlugin({ maxEntries: 240, maxAgeSeconds: 30 * DAY, purgeOnQuotaError: true })],
});

const publicFiles = new CacheFirst({
  cacheName: "public-files",
  plugins: [neverCachePrivateResponses, new ExpirationPlugin({ maxEntries: 40, maxAgeSeconds: 30 * DAY, purgeOnQuotaError: true })],
});

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  precacheOptions: { cleanupOutdatedCaches: true },
  skipWaiting: false,
  // No claim: an activated worker must not take over tabs still running the old bundle;
  // each tab adopts the new worker only on its own reload.
  clientsClaim: false,
  navigationPreload: false,
  runtimeCaching: [
    {
      matcher: ({ sameOrigin }) => !sameOrigin,
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ sameOrigin, url }) => sameOrigin && (url.pathname.startsWith("/api/") || url.pathname.startsWith("/auth/")),
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ sameOrigin, url }) => sameOrigin && url.pathname.startsWith("/_next/static/"),
      handler: staticAssets,
    },
    {
      matcher: ({ sameOrigin, url }) =>
        sameOrigin && (url.pathname.startsWith("/fonts/") || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/images/")),
      handler: publicFiles,
    },
    {
      matcher: ({ request }) => request.mode === "navigate",
      handler: new NetworkOnly(),
    },
  ],
  fallbacks: {
    entries: [
      {
        url: "/~offline",
        matcher: ({ request }) => request.mode === "navigate",
      },
    ],
  },
});

serwist.addEventListeners();
