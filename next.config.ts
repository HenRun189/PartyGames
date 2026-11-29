import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Erlaubt Tests von anderen Geräten/Origins im lokalen Netz (z. B. Handy per WLAN-IP).
  allowedDevOrigins: ["127.0.0.1", "[::1]", "::1", "192.168.*.*", "10.*.*.*"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
