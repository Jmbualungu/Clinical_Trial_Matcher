import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const EMBED_PARENT_ORIGINS = (process.env.NEXT_PUBLIC_EMBED_PARENT_ORIGINS ?? "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const frameAncestors =
  EMBED_PARENT_ORIGINS.length > 0
    ? `frame-ancestors 'self' ${EMBED_PARENT_ORIGINS.join(" ")}`
    : `frame-ancestors 'self'`;

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  async headers() {
    // Allow framing only on the matcher entry routes. The rest of the
    // site stays default-deny (no framing) to limit clickjacking surface.
    const cspHeader = { key: "Content-Security-Policy", value: frameAncestors };
    return [
      { source: "/match/:path*", headers: [cspHeader] },
      { source: "/match", headers: [cspHeader] },
      { source: "/clinician/match/:path*", headers: [cspHeader] },
      { source: "/clinician/match", headers: [cspHeader] },
    ];
  },
};

// Sentry wrapper. When SENTRY_AUTH_TOKEN is unset (e.g. local dev),
// source map upload is skipped — build still succeeds.
export default withSentryConfig(nextConfig, {
  silent: !process.env.CI,
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  tunnelRoute: "/monitoring",
});
