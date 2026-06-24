import { prisma } from "@/lib/prisma";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://techpulse.io";

export const dynamic = "force-dynamic";

export async function GET() {
  const signals = await prisma.signal.findMany({
    where: { status: "published" },
    select: {
      slug: true,
      summary: true,
      category: true,
      overallScore: true,
      createdAt: true,
      article: {
        select: {
          title: true,
          url: true,
          publishedAt: true,
          source: { select: { name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const items = signals
    .map(
      (s) => `    <item>
      <title><![CDATA[${s.article.title}]]></title>
      <link>${APP_URL}/news/${s.slug}</link>
      <guid isPermaLink="true">${APP_URL}/news/${s.slug}</guid>
      <description><![CDATA[${s.summary}]]></description>
      <category>${s.category}</category>
      <pubDate>${new Date(s.article.publishedAt).toUTCString()}</pubDate>
      <source url="${s.article.url}">${s.article.source.name}</source>
    </item>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>TechPulse</title>
    <link>${APP_URL}</link>
    <description>Discover the Signals That Matter — AI-powered intelligence for tech, AI, EV, energy, and more.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${APP_URL}/rss" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
