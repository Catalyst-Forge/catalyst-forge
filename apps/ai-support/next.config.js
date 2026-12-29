const path = require("path");
const { headers } = require("../../next-security-headers.cjs");
const { nextRedirects } = require("../../old-domain-redirects.cjs");

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  poweredByHeader: false,
  experimental: {
    // Hostinger's build sandbox refuses loopback TCP connections, which
    // Turbopack's default child processes need to run PostCSS. Worker threads
    // need no socket.
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  outputFileTracingRoot: path.join(__dirname, "../../"),
  images: {
    unoptimized: true,
  },
  transpilePackages: ["@repo/ui", "@repo/config", "@repo/api"],
  headers,
  async redirects() {
    return nextRedirects({ subdomain: "ai", apiPrefix: "ai/chat" });
  },
};

module.exports = nextConfig;
