import type { Metadata } from "next";
import { WebVitals } from "@/components/WebVitals";
import "./globals.css";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://techpulse.io";

export const metadata: Metadata = {
  title: {
    default: "TechPulse — Discover the Signals That Matter",
    template: "%s | TechPulse",
  },
  description:
    "AI-powered intelligence platform for AI, EV, energy, and tech industries. Discover important signals from thousands of daily news.",
  metadataBase: new URL(APP_URL),
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "TechPulse",
    title: "TechPulse — Discover the Signals That Matter",
    description: "AI-powered intelligence platform for AI, EV, energy, and tech industries.",
  },
  twitter: {
    card: "summary_large_image",
    title: "TechPulse — Discover the Signals That Matter",
    description: "AI-powered intelligence platform for AI, EV, energy, and tech industries.",
  },
  alternates: {
    canonical: APP_URL,
    types: {
      "application/rss+xml": `${APP_URL}/rss`,
    },
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <WebVitals />
        {children}
      </body>
    </html>
  );
}
