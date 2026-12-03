import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { serwist } from "@serwist/next/config";

const OFFLINE_ROUTE = "/~offline";
const offlineHtml = readFileSync(".next/server/app/~offline.html", "utf8");
const offlineRevision = createHash("sha256").update(offlineHtml).digest("hex").slice(0, 12);

const offlineAssets = [...new Set(offlineHtml.match(/\/_next\/static\/[^\s"'<>\\]+/g) ?? [])].filter((url) =>
  existsSync(`.next/${url.slice("/_next/".length)}`),
);

export default serwist({
  swSrc: "src/sw.ts",
  swDest: "public/sw.js",
  precachePrerendered: false,
  globPatterns: [],
  additionalPrecacheEntries: [{ url: OFFLINE_ROUTE, revision: offlineRevision }, ...offlineAssets.map((url) => ({ url, revision: null }))],
});
