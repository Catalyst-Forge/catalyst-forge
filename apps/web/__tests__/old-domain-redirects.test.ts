import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const {
  htaccessRedirect,
  nextRedirects,
} = require("../../../old-domain-redirects.cjs");

describe("old domain redirects", () => {
  it("matches only the old main domain and keeps the path", () => {
    const [rule] = nextRedirects({ apiPrefix: "api/" });
    const host = new RegExp(`^${rule.has[0].value}$`);

    expect(host.test("catalystforge.web.id")).toBe(true);
    expect(host.test("www.catalystforge.web.id")).toBe(true);
    // A match here would redirect the new site to itself forever.
    expect(host.test("catalystforge.co.id")).toBe(false);
    expect(host.test("www.catalystforge.co.id")).toBe(false);
    expect(host.test("crm.catalystforge.web.id")).toBe(false);
    expect(rule.destination).toBe("https://catalystforge.co.id/:path");
    expect(rule.permanent).toBe(true);
  });

  it("leaves the API on the old host", () => {
    const [rule] = nextRedirects({ apiPrefix: "api/" });
    const path = new RegExp(`^${rule.source.replace("/:path", "/")}$`);

    expect(path.test("/api/contact")).toBe(false);
    expect(path.test("/")).toBe(true);
    expect(path.test("/portfolio/procurement-hte")).toBe(true);
  });

  it("sends a subdomain to the same subdomain on the new domain", () => {
    const [rule] = nextRedirects({ subdomain: "ai", apiPrefix: "ai/chat" });

    expect(rule.destination).toBe("https://ai.catalystforge.co.id/:path");
    expect(htaccessRedirect("crm")).toContain(
      "RewriteRule ^ https://crm.catalystforge.co.id%{REQUEST_URI} [R=301,L]",
    );
  });
});
