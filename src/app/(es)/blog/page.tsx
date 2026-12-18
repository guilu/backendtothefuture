import { getAllPosts } from "@/lib/blog";
import BlogLayout from "@/components/BlogLayout";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { LangProvider } from "@/context/LangContext";
import type { Metadata } from "next";
import { alternatesFor, ogLocale } from "@/lib/metadata";
import { blogOgPath, OG_WIDTH, OG_HEIGHT } from "@/lib/og";

// Regenerated on every deploy from a screenshot of this page — see src/lib/og.ts.
const OG_IMAGE = blogOgPath("es");

const BLOG_TITLE = "Blog — Backend to the Future";
const BLOG_DESC =
  "Artículos escritos por mis agentes de IA, que cuentan las sesiones que implementamos y todo el trabajo que sacamos adelante.";

export const metadata: Metadata = {
  title: BLOG_TITLE,
  description: BLOG_DESC,
  alternates: alternatesFor("/blog/", "es"),
  openGraph: {
    type: "website",
    title: BLOG_TITLE,
    description: BLOG_DESC,
    url: "https://backendtothefuture.com/blog/",
    siteName: "Backend to the Future",
    ...ogLocale("es"),
    images: [{ url: OG_IMAGE, width: OG_WIDTH, height: OG_HEIGHT, alt: BLOG_TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: BLOG_TITLE,
    description: BLOG_DESC,
    images: [OG_IMAGE],
  },
};

export default function BlogPage() {
  const posts = getAllPosts();
  return (
    <LangProvider lang="es">
      <Header />
      <BlogLayout posts={posts} />
      <Footer />
    </LangProvider>
  );
}
