import type { MetadataRoute } from "next";

// Built once at build time: the app is exported as static HTML.
export const dynamic = "force-static";

const siteUrl = "https://company.catalystforge.web.id";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { allow: "/", userAgent: "*" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
