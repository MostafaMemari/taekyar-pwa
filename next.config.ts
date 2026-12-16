import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    const canonicalOrigin = "https://app.taekyar.ir";
    return ["taekyar-pwa.vercel.app", "taekyar-pwa-mostafamemaris-projects.vercel.app"].map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: `${canonicalOrigin}/:path*`,
      permanent: false,
    }));
  },
  async rewrites() {
    const apiTarget = process.env.API_PROXY_TARGET?.replace(/\/+$/, "");
    if (!apiTarget) return [];

    return [{ source: "/api/v1/:path*", destination: `${apiTarget}/api/v1/:path*` }];
  },
};

export default nextConfig;
