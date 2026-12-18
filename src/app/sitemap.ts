import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";
import { localizePath } from "@/lib/i18n";

// Required for `output: export` — emit a static sitemap.xml at build time.
export const dynamic = "force-static";

const BASE = "https://backendtothefuture.com";

/**
 * One entry per URL per language, each declaring the other as its alternate.
 *
 * <p>Listing only the Spanish URLs would leave the English ones discoverable
 * solely through the language toggle — crawlable in principle, but with nothing
 * telling Google they are translations rather than thin duplicates.
 */
function bothLocales(
  barePath: string,
  rest: Omit<MetadataRoute.Sitemap[number], "url" | "alternates">,
): MetadataRoute.Sitemap {
  const es = `${BASE}${localizePath(barePath, "es")}`;
  const en = `${BASE}${localizePath(barePath, "en")}`;
  const languages = { es, en, "x-default": es };
  return [
    { url: es, alternates: { languages }, ...rest },
    { url: en, alternates: { languages }, ...rest },
  ];
}

/**
 * When the cookie policy text last changed (`CookiesPolicy.tsx`). Update it by
 * hand when the policy changes.
 *
 * <p>`lastModified` used to be the build time for every page that is not a
 * post, so it moved on each deploy whether anything changed or not. Google
 * stops trusting a site's `lastmod` once it learns the values are noise.
 */
const COOKIES_UPDATED = new Date("2026-08-09");

export default function sitemap(): MetadataRoute.Sitemap {
  const all = getAllPosts();
  // The home and the blog index change when a post is published, so they take
  // the date of the newest one.
  const latest = all
    .map((post) => post.date)
    .filter(Boolean)
    .sort()
    .at(-1);
  const latestDate = latest ? new Date(latest) : COOKIES_UPDATED;

  const posts = all.flatMap((post) =>
    bothLocales(`/blog/${post.slug}/`, {
      lastModified: post.date ? new Date(post.date) : latestDate,
      changeFrequency: "yearly",
      priority: 0.6,
    }),
  );

  return [
    ...bothLocales("/", { lastModified: latestDate, changeFrequency: "monthly", priority: 1 }),
    ...bothLocales("/blog/", { lastModified: latestDate, changeFrequency: "weekly", priority: 0.8 }),
    ...posts,
    ...bothLocales("/cookies/", { lastModified: COOKIES_UPDATED, changeFrequency: "yearly", priority: 0.2 }),
  ];
}
