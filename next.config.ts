import type { NextConfig } from "next";

const IMMUTABLE = "public, max-age=31536000, immutable";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  reactCompiler: true,
  // Admin image uploads go through a Server Action (15 MB cap in lib/uploads.ts) and pass
  // proxy.ts on the way, which buffers request bodies — both default far lower.
  experimental: {
    serverActions: { bodySizeLimit: "16mb" },
    proxyClientMaxBodySize: "16mb",
  },
  // Files under public/ ship with max-age=0. The icon/share set and the OG font never
  // change in place — a new key visual gets a new filename — so they can be cached hard.
  // Anything under app/ (favicon.ico, icon.svg, opengraph-image) is hashed by Next already.
  async headers() {
    return [
      {
        source: "/:file(icon-.*\\.png|og-image.*\\.(?:jpg|png)|twitter-card.*\\.jpg)",
        headers: [{ key: "Cache-Control", value: IMMUTABLE }],
      },
      {
        source: "/fonts/:path*",
        headers: [{ key: "Cache-Control", value: IMMUTABLE }],
      },
    ];
  },
};

export default nextConfig;
