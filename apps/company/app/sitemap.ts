import type { MetadataRoute } from "next";

// Built once at build time: the app is exported as static HTML.
export const dynamic = "force-static";

const siteUrl = "https://company.catalystforge.web.id";
const routes = [
  "",
  "/about",
  "/contact",
  "/governance",
  "/operations",
  "/sustainability",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((path) => ({
    changeFrequency: "weekly",
    lastModified: new Date(),
    priority: path ? 0.7 : 1,
    // Pages are exported as folders (trailingSlash), so URLs end in "/".
    url: `${siteUrl}${path}/`,
  }));
}
