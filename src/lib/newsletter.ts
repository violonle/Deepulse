import { prisma } from "@/lib/prisma";
import { getFollowedSignals } from "@/lib/follows";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://techpulse.io";

export interface NewsletterSignal {
  id: string;
  slug: string;
  category: string;
  summary: string;
  overallScore: number;
  whyItMatters: { points: string[] };
  tags: string[];
  article: {
    title: string;
    url: string;
    publishedAt: Date;
    source: { name: string };
  };
}

function renderSignal(signal: NewsletterSignal): string {
  const points = signal.whyItMatters.points
    .map((p) => `<li style="margin:4px 0;color:#374151;">${p}</li>`)
    .join("");

  return `
    <div style="border-bottom:1px solid #e5e7eb;padding:16px 0;">
      <div style="display:flex;align-items:center;gap:8px;">
        <span style="background:#4361ee;color:white;padding:2px 8px;border-radius:4px;font-size:12px;">${signal.category.toUpperCase()}</span>
        <span style="font-weight:bold;color:#4361ee;font-size:16px;">${Math.round(signal.overallScore)}</span>
      </div>
      <h3 style="margin:8px 0 4px;font-size:15px;">
        <a href="${APP_URL}/news/${signal.slug}" style="color:#1a1a2e;text-decoration:none;">${signal.article.title}</a>
      </h3>
      <p style="margin:0 0 8px;font-size:13px;color:#6b7280;line-height:1.5;">${signal.summary}</p>
      <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#374151;">Why It Matters:</p>
      <ul style="margin:0;padding-left:16px;font-size:13px;">${points}</ul>
      <div style="margin-top:8px;">
        <a href="${signal.article.url}" target="_blank" style="display:inline-block;background:#4361ee;color:white;padding:6px 14px;border-radius:4px;font-size:12px;text-decoration:none;">Read Original →</a>
      </div>
    </div>`;
}

export function renderDailyBrief(signals: NewsletterSignal[], date: string): string {
  const signalHtml = signals.map(renderSignal).join("");

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#fafafa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;">
    <div style="background:#1a1a2e;color:white;padding:24px;text-align:center;">
      <h1 style="margin:0;font-size:22px;">TechPulse Daily Brief</h1>
      <p style="margin:8px 0 0;font-size:13px;opacity:0.8;">${date} · Top ${signals.length} Signals</p>
    </div>
    <div style="padding:0 24px;">
      ${signalHtml}
    </div>
    <div style="padding:24px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="margin:0;font-size:12px;color:#9ca3af;">Discover the Signals That Matter</p>
      <p style="margin:4px 0 0;font-size:11px;color:#9ca3af;">
        <a href="${APP_URL}/settings/newsletter" style="color:#4361ee;">Manage Preferences</a> · 
        <a href="${APP_URL}/unsubscribe?token=xxx" style="color:#9ca3af;">Unsubscribe</a>
      </p>
    </div>
  </div>
</body>
</html>`;
}

export function renderWeeklyRoundup(signals: NewsletterSignal[], date: string): string {
  const signalHtml = signals.map(renderSignal).join("");

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#fafafa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;">
    <div style="background:#1a1a2e;color:white;padding:24px;text-align:center;">
      <h1 style="margin:0;font-size:22px;">TechPulse Weekly Roundup</h1>
      <p style="margin:8px 0 0;font-size:13px;opacity:0.8;">${date} · Top ${signals.length} Signals This Week</p>
    </div>
    <div style="padding:0 24px;">
      ${signalHtml}
    </div>
    <div style="padding:24px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="margin:0;font-size:12px;color:#9ca3af;">Discover the Signals That Matter</p>
    </div>
  </div>
</body>
</html>`;
}

export function renderCategoryNewsletter(
  signals: NewsletterSignal[],
  date: string,
  categoryName: string
): string {
  const signalHtml = signals.map(renderSignal).join("");

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#fafafa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;">
    <div style="background:#1a1a2e;color:white;padding:24px;text-align:center;">
      <h1 style="margin:0;font-size:22px;">TechPulse ${categoryName} Daily</h1>
      <p style="margin:8px 0 0;font-size:13px;opacity:0.8;">${date} · Top ${signals.length} Signals</p>
    </div>
    <div style="padding:0 24px;">
      ${signalHtml}
    </div>
    <div style="padding:24px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="margin:0;font-size:12px;color:#9ca3af;">Discover the Signals That Matter</p>
    </div>
  </div>
</body>
</html>`;
}

const CATEGORY_NAMES: Record<string, string> = {
  ai: "AI",
  ev: "EV",
  energy: "Energy",
  semiconductors: "Semiconductor",
  space: "Space",
};

export async function generateDailyBrief() {
  const signals = await prisma.signal.findMany({
    select: {
      id: true,
      slug: true,
      category: true,
      summary: true,
      overallScore: true,
      whyItMatters: true,
      tags: true,
      article: {
        select: { title: true, url: true, publishedAt: true, source: { select: { name: true } } },
      },
    },
    orderBy: { overallScore: "desc" },
    take: 10,
  });

  const date = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const html = renderDailyBrief(signals as never[], date);
  const subject = `TechPulse Daily Brief — ${date}`;

  return { subject, html, signalCount: signals.length };
}

export async function generateWeeklyRoundup() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const signals = await prisma.signal.findMany({
    where: { createdAt: { gte: sevenDaysAgo } },
    select: {
      id: true,
      slug: true,
      category: true,
      summary: true,
      overallScore: true,
      whyItMatters: true,
      tags: true,
      article: {
        select: { title: true, url: true, publishedAt: true, source: { select: { name: true } } },
      },
    },
    orderBy: { overallScore: "desc" },
    take: 50,
  });

  const date = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const html = renderWeeklyRoundup(signals as never[], date);
  const subject = `TechPulse Weekly Roundup — ${date}`;

  return { subject, html, signalCount: signals.length };
}

export async function generateCategoryNewsletter(category: string) {
  const signals = await prisma.signal.findMany({
    where: { category: category as never },
    select: {
      id: true,
      slug: true,
      category: true,
      summary: true,
      overallScore: true,
      whyItMatters: true,
      tags: true,
      article: {
        select: { title: true, url: true, publishedAt: true, source: { select: { name: true } } },
      },
    },
    orderBy: { overallScore: "desc" },
    take: 10,
  });

  const date = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const name = CATEGORY_NAMES[category] || category;
  const html = renderCategoryNewsletter(signals as never[], date, name);
  const subject = `TechPulse ${name} Daily — ${date}`;

  return { subject, html, signalCount: signals.length };
}

export async function generatePersonalizedNewsletter(userId: string) {
  const [followedSignals, interests, follows] = await Promise.all([
    getFollowedSignals(userId, 10),
    prisma.userInterest.findMany({
      where: { userId },
      orderBy: { weight: "desc" },
      take: 3,
    }),
    prisma.userFollow.findMany({
      where: { userId, entityType: "trend" },
      take: 5,
    }),
  ]);

  const interestCategories = interests.map((i) => i.category);
  const followedTrendIds = follows.map((f) => f.entityId);

  let interestSignals: typeof followedSignals = [];
  if (interestCategories.length > 0 && followedSignals.length < 10) {
    interestSignals = (await prisma.signal.findMany({
      where: { category: { in: interestCategories as never[] } },
      select: {
        id: true,
        slug: true,
        category: true,
        summary: true,
        overallScore: true,
        whyItMatters: true,
        tags: true,
        article: {
          select: {
            title: true,
            url: true,
            publishedAt: true,
            source: { select: { name: true } },
          },
        },
      },
      orderBy: { overallScore: "desc" },
      take: 10 - followedSignals.length,
    })) as typeof followedSignals;
  }

  let trendSignals: typeof followedSignals = [];
  if (followedTrendIds.length > 0 && followedSignals.length + interestSignals.length < 10) {
    const trendSignalIds = (
      await prisma.trendSignal.findMany({
        where: { trendId: { in: followedTrendIds } },
        select: { signalId: true },
        orderBy: { createdAt: "desc" },
        take: 20,
      })
    ).map((ts) => ts.signalId);

    if (trendSignalIds.length > 0) {
      trendSignals = (await prisma.signal.findMany({
        where: { id: { in: trendSignalIds } },
        select: {
          id: true,
          slug: true,
          category: true,
          summary: true,
          overallScore: true,
          whyItMatters: true,
          tags: true,
          article: {
            select: {
              title: true,
              url: true,
              publishedAt: true,
              source: { select: { name: true } },
            },
          },
        },
        orderBy: { overallScore: "desc" },
        take: 10 - followedSignals.length - interestSignals.length,
      })) as typeof followedSignals;
    }
  }

  const allSignals = [...followedSignals, ...interestSignals, ...trendSignals]
    .filter((s, i, arr) => arr.findIndex((x) => x.id === s.id) === i)
    .slice(0, 10);

  const fallbackSignals =
    allSignals.length > 0
      ? []
      : await prisma.signal.findMany({
          select: {
            id: true,
            slug: true,
            category: true,
            summary: true,
            overallScore: true,
            whyItMatters: true,
            tags: true,
            article: {
              select: {
                title: true,
                url: true,
                publishedAt: true,
                source: { select: { name: true } },
              },
            },
          },
          orderBy: { overallScore: "desc" },
          take: 10,
        });

  const signals = allSignals.length > 0 ? allSignals : fallbackSignals;
  const date = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const interestLabel = interestCategories
    .slice(0, 2)
    .map((c) => CATEGORY_NAMES[c] || c)
    .join(" & ");

  const html = renderDailyBrief(signals as never[], date);
  const subject = interestLabel
    ? `TechPulse ${interestLabel} Brief — ${date}`
    : `TechPulse Personalized Brief — ${date}`;

  return { subject, html, signalCount: signals.length };
}
