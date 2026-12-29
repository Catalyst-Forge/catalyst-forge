// Exported as static HTML (out/), so it needs no Node.js process when hosted.
// Security headers are written to out/.htaccess by scripts/prepare-static.mjs,
// because static hosting has no Next.js server to send them.

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  poweredByHeader: false,
  experimental: {
    // Hostinger's build sandbox refuses loopback TCP connections, which
    // Turbopack's default child processes need to run PostCSS. Worker threads
    // need no socket.
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  images: {
    unoptimized: true,
  },
  transpilePackages: ["@repo/ui", "@repo/config", "@repo/api"],
};

module.exports = nextConfig;
