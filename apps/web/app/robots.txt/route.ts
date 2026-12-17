// robots.txt as a route handler instead of app/robots.ts: Next's
// MetadataRoute.Robots cannot emit a Content-Signal line.
//
// Content-Signal (https://contentsignals.org) tells crawlers how the content
// may be used: search=yes lets search engines index it, ai-input=yes lets AI
// assistants read it to answer questions about CatalystForge, and ai-train=no
// opts out of model training. Change ai-train to "yes" to allow training too.

const siteUrl = "https://catalystforge.web.id";

export const dynamic = "force-static";

const body = `User-Agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

export function GET() {
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
