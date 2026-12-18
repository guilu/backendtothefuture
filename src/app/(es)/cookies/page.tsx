import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CookiesPolicy from "@/components/CookiesPolicy";
import { LangProvider } from "@/context/LangContext";
import type { Metadata } from "next";
import { alternatesFor, ogLocale } from "@/lib/metadata";

const TITLE = "Política de cookies — Backend to the Future";
const DESCRIPTION =
  "Cómo usa Backend to the Future las cookies y Google Analytics, y cómo retirar tu consentimiento.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: alternatesFor("/cookies/", "es"),
  // Without its own card this page inherited the home page's, og:url included,
  // so a shared link to the policy was announced as the home page.
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: "https://backendtothefuture.com/cookies/",
    siteName: "Backend to the Future",
    images: [{ url: "/home-og.jpg", width: 1200, height: 630, alt: "Backend to the Future" }],
    ...ogLocale("es"),
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/home-og.jpg"],
  },
  robots: { index: true, follow: true },
};

export default function CookiesPage() {
  return (
    <LangProvider lang="es">
      <Header />
      <CookiesPolicy />
      <Footer />
    </LangProvider>
  );
}
