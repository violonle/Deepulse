import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://techpulse.io";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/api",
          "/settings",
          "/bookmarks",
          "/watchlist",
          "/watchlists",
          "/following",
        ],
      },
    ],
    sitemap: `${APP_URL}/sitemap.xml`,
  };
}
