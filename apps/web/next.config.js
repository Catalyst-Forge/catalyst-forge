const path = require("path");
const { headers: securityHeaders } = require("../../next-security-headers.cjs");
const { nextRedirects } = require("../../old-domain-redirects.cjs");

// RFC 8288 Link header on the homepages pointing AI agents at llms.txt, the
// Markdown summary of the site, so they need not guess where it lives.
const llmsTxtLink = {
  key: "Link",
  value: '</llms.txt>; rel="describedby"; type="text/markdown"',
};

async function headers() {
  return [
    ...(await securityHeaders()),
    { source: "/", headers: [llmsTxtLink] },
    { source: "/en", headers: [llmsTxtLink] },
  ];
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  poweredByHeader: false,
  outputFileTracingRoot: path.join(__dirname, "../../"),
  experimental: {
    // Hostinger's build sandbox refuses loopback TCP connections, which
    // Turbopack's default child processes need to run PostCSS. Worker threads
    // need no socket.
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  images: {
    // Resized WebP from the standalone server (sharp is traced into it). The
    // cache lives in each release, so a deploy also refreshes changed images.
    minimumCacheTTL: 86400,
  },
  transpilePackages: ["@repo/ui", "@repo/config"],
  headers,
  async redirects() {
    // Old standalone pages that now live as sections of the homepage.
    const sections = {
      products: "products",
      process: "process",
      testimonials: "projects",
      contact: "contact",
    };

    return [
      ...nextRedirects({ apiPrefix: "api/" }),
      ...Object.entries(sections).flatMap(([path, section]) => [
        { source: `/${path}`, destination: `/#${section}`, permanent: true },
        {
          source: `/en/${path}`,
          destination: `/en#${section}`,
          permanent: true,
        },
      ]),
      // Indonesian is served without a prefix.
      { source: "/id", destination: "/", permanent: true },
      { source: "/id/:path*", destination: "/:path*", permanent: true },
    ];
  },
};

module.exports = nextConfig;
