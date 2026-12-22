import type { NextConfig } from "next";

const COMMON_SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
];

const CROSS_ORIGIN_ISOLATION_HEADERS = [
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: COMMON_SECURITY_HEADERS,
      },
      {
        source: "/studio",
        headers: CROSS_ORIGIN_ISOLATION_HEADERS,
      },
      {
        source: "/lesson/:path*",
        headers: CROSS_ORIGIN_ISOLATION_HEADERS,
      },
      {
        source: "/workers/:path*",
        headers: [
          ...CROSS_ORIGIN_ISOLATION_HEADERS,
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
