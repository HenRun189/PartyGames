import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Erlaubt Tests von anderen Geräten/Origins im lokalen Netz (z. B. Handy per WLAN-IP).
  allowedDevOrigins: ["127.0.0.1", "[::1]", "::1", "192.168.*.*", "10.*.*.*"],
  // Alte Imposter-Adressen (Alpha) führen zur gemeinsamen Online-Lobby.
  redirects: async () => [
    { source: "/imposter/online", destination: "/online", permanent: true },
    { source: "/imposter/online/:code", destination: "/online/:code", permanent: true },
  ],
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
