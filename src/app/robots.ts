import type { MetadataRoute } from "next";

// Required for `output: export` — emit a static robots.txt at build time.
export const dynamic = "force-static";

const BASE = "https://backendtothefuture.com";

export default function robots(): MetadataRoute.Robots {
  return {
    // /design-system/ is not disallowed on purpose: it carries
    // `noindex`, and a crawler blocked by robots.txt never gets to read it, so
    // a linked URL could still be indexed without a snippet.
    rules: { userAgent: "*", allow: "/" },
    // No `host`: a Yandex-only directive that Google ignores.
    sitemap: `${BASE}/sitemap.xml`,
  };
}
