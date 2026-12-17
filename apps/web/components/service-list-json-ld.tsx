import type { Locale } from "@/lib/i18n";
import { createServiceListJsonLd } from "@/lib/service-page-metadata";

/** The services as top-level JSON-LD Service nodes, for the homepages. */
export function ServiceListJsonLd({ locale }: { locale: Locale }) {
  // "<" is escaped so no copy can ever close the script tag early.
  const jsonLd = JSON.stringify(createServiceListJsonLd(locale)).replace(
    /</g,
    "\\u003c",
  );

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd }}
    />
  );
}
