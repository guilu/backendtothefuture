import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CookiesPolicy from "@/components/CookiesPolicy";
import { LangProvider } from "@/context/LangContext";
import { alternatesFor, ogLocale } from "@/lib/metadata";
import type { Metadata } from "next";

const TITLE = "Cookie Policy — Backend to the Future";
const DESCRIPTION =
  "How Backend to the Future uses cookies and Google Analytics, and how to withdraw your consent.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: alternatesFor("/cookies/", "en"),
  // Without its own card this page inherited the home page's, og:url included,
  // so a shared link to the policy was announced as the home page.
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: "https://backendtothefuture.com/en/cookies/",
    siteName: "Backend to the Future",
    images: [{ url: "/home-og.jpg", width: 1200, height: 630, alt: "Backend to the Future" }],
    ...ogLocale("en"),
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/home-og.jpg"],
  },
  robots: { index: true, follow: true },
};

export default function EnCookiesPage() {
  return (
    <LangProvider lang="en">
      <Header />
      <CookiesPolicy />
      <Footer />
    </LangProvider>
  );
}
