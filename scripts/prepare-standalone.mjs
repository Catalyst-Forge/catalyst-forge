// Runs as each app's `postbuild` (npm runs it after `build`, in the app's own
// folder). Next's standalone server does not copy `.next/static` or `public`
// into `.next/standalone`, so without this step the server answers pages but
// 404s every stylesheet, script and image. After it runs, the app starts with
// `node apps/<app>/.next/standalone/apps/<app>/server.js` and nothing else.

import { cpSync, existsSync } from "node:fs";
import path from "node:path";

const appDir = process.cwd();
const appName = path.basename(appDir);
const standaloneAppDir = path.join(appDir, ".next/standalone/apps", appName);

if (!existsSync(standaloneAppDir)) {
  console.error(
    `prepare-standalone: ${standaloneAppDir} is missing; is output: "standalone" set?`,
  );
  process.exit(1);
}

cpSync(
  path.join(appDir, ".next/static"),
  path.join(standaloneAppDir, ".next/static"),
  { recursive: true },
);

if (existsSync(path.join(appDir, "public"))) {
  cpSync(path.join(appDir, "public"), path.join(standaloneAppDir, "public"), {
    recursive: true,
  });
}

console.log(
  `prepare-standalone: copied static assets into ${standaloneAppDir}`,
);
