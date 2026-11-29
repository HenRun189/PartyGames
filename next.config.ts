import type { NextConfig } from "next";

// Live (henrun.de/partygame): statischer Export, nginx liefert die Dateien aus.
// Lokal bleibt alles beim normalen Dev-Server.
const staticExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  ...(staticExport ? { output: "export" as const, trailingSlash: true, images: { unoptimized: true } } : {}),
  basePath,
  /* config options here */
  // Erlaubt Tests von anderen Geräten/Origins im lokalen Netz (z. B. Handy per WLAN-IP).
  allowedDevOrigins: ["127.0.0.1", "[::1]", "::1", "192.168.*.*", "10.*.*.*"],
  // Alte Imposter-Adressen (Alpha) führen zur gemeinsamen Online-Lobby.
  ...(staticExport
    ? {}
    : {
        redirects: async () => [
          { source: "/imposter/online", destination: "/online", permanent: true },
          { source: "/imposter/online/:code", destination: "/online/:code", permanent: true },
        ],
      }),
  ...(staticExport ? {} : { cacheComponents: true }),
  // Partial Prefetching braucht einen Node-Server und geht nicht im statischen Export.
  ...(staticExport ? {} : { partialPrefetching: true }),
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
