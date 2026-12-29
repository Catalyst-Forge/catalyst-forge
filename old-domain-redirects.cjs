// The sites moved from catalystforge.web.id to catalystforge.co.id. Every site
// on the old domain sends visitors to the same page on the new one, so old
// links, ads and search results keep working. The rules match on the host
// name, so the same build can serve both domains.
//
// Keep the old domain registered and its sites deployed for as long as these
// redirects should work.

const OLD_DOMAIN = "catalystforge.web.id";
const NEW_DOMAIN = "catalystforge.co.id";

/** `subdomain` is "" for the main site, or for example "crm". */
function hosts(subdomain) {
  const prefix = subdomain ? `${subdomain}.` : "";
  const oldHost = `${prefix}${OLD_DOMAIN}`.replace(/\./g, "\\.");

  return {
    oldHostPattern: `(?:www\\.)?${oldHost}`,
    newOrigin: `https://${prefix}${NEW_DOMAIN}`,
  };
}

/**
 * For `redirects()` in next.config.js. `apiPrefix` (for example "api/") is
 * left alone: tabs that were open during the move still post to the old host,
 * and the Content-Security-Policy blocks them from following a redirect.
 */
function nextRedirects({ subdomain = "", apiPrefix }) {
  const { oldHostPattern, newOrigin } = hosts(subdomain);

  return [
    {
      source: `/:path((?!${apiPrefix}).*)`,
      has: [{ type: "host", value: oldHostPattern }],
      destination: `${newOrigin}/:path`,
      permanent: true,
    },
  ];
}

/** The same redirect for the .htaccess of a statically exported app. */
function htaccessRedirect(subdomain) {
  const { oldHostPattern, newOrigin } = hosts(subdomain);

  // Hashed assets are left alone so that tabs that were open during the move
  // can still load their scripts.
  return `<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteCond %{HTTP_HOST} ^${oldHostPattern}$ [NC]
  RewriteCond %{REQUEST_URI} !^/_next/
  RewriteRule ^ ${newOrigin}%{REQUEST_URI} [R=301,L]
</IfModule>`;
}

module.exports = { nextRedirects, htaccessRedirect };
