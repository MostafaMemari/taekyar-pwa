import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { serwist } from "@serwist/next/config";

const OFFLINE_ROUTE = "/~offline";
const OFFLINE_HTML = "~offline.html";
const SERVER_DIR = ".next/server";

function findOfflineHtml() {
  const legacyPath = join(SERVER_DIR, "app", OFFLINE_HTML);
  if (existsSync(legacyPath)) return legacyPath;

  // With a deployment adapter (Vercel sets NEXT_ADAPTER_PATH), Next 16 writes
  // prerendered pages under .next/server/route-cache instead of .next/server/app.
  const match = readdirSync(SERVER_DIR, { recursive: true, encoding: "utf8" }).find((file) => file.endsWith(OFFLINE_HTML));
  if (!match) throw new Error(`Prerendered ${OFFLINE_HTML} was not found under ${SERVER_DIR}`);
  return join(SERVER_DIR, match);
}

const offlineHtml = readFileSync(findOfflineHtml(), "utf8");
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
