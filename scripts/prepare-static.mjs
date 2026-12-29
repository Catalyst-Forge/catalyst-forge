// Runs as the `postbuild` of apps built with `output: "export"` (npm runs it
// in the app's own folder). Static hosting has no Next.js server to send the
// security headers from next-security-headers.cjs, so this writes them into
// out/.htaccess for Apache/LiteSpeed, together with caching rules, the 404
// page and the redirect from the old domain. The out/ folder is then the whole
// site. HTTPS redirects are left to the host's own setting, to avoid loops
// behind its proxy.

import { existsSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const outDir = path.join(process.cwd(), "out");

if (!existsSync(outDir)) {
  console.error(
    `prepare-static: ${outDir} is missing; is output: "export" set?`,
  );
  process.exit(1);
}

// The shared module drops 'unsafe-eval' from the CSP only in production.
process.env.NODE_ENV = "production";
const require = createRequire(import.meta.url);
const { securityHeaders } = require("../next-security-headers.cjs");
const { htaccessRedirect } = require("../old-domain-redirects.cjs");

// Each static app is served on the subdomain it is named after.
const subdomain = path.basename(process.cwd());

const quote = (value) =>
  `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

const htaccess = `# Written by scripts/prepare-static.mjs at build time; do not edit.
Options -Indexes
ErrorDocument 404 /404.html

${htaccessRedirect(subdomain)}

<IfModule mod_headers.c>
${securityHeaders.map(({ key, value }) => `  Header always set ${key} ${quote(value)}`).join("\n")}

  # Pages and their router payloads (.txt) have no hash in their names, so
  # they must be revalidated; _next/static/.htaccess caches hashed assets.
  <FilesMatch "\\.(html|txt)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
</IfModule>
`;

// Everything under _next/static has a content hash in its name, so it can be
// cached for good. A nested .htaccess is the portable way to scope this.
const immutable = `# Written by scripts/prepare-static.mjs at build time; do not edit.
<IfModule mod_headers.c>
  Header set Cache-Control "public, max-age=31536000, immutable"
</IfModule>
`;

writeFileSync(path.join(outDir, ".htaccess"), htaccess);
if (existsSync(path.join(outDir, "_next/static"))) {
  writeFileSync(path.join(outDir, "_next/static/.htaccess"), immutable);
}
console.log(`prepare-static: wrote .htaccess files into ${outDir}`);
