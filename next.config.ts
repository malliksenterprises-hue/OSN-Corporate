import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  assetPrefix: process.env.OSN_CORPORATE_PUBLIC === "1" ? "/corporate-assets" : undefined,
  distDir: process.env.OSN_CORPORATE_DIST_DIR || ".next",
  async headers() {
    return [{source:"/enquiries/:path*",headers:[{key:"Cache-Control",value:"private, no-store"},{key:"X-Robots-Tag",value:"noindex, nofollow"}]}, {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ...(process.env.OSN_CORPORATE_PUBLIC === "1" ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
      ],
    }];
  },
};
export default config;
