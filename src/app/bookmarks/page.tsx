import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const dynamic = "force-dynamic";

export default async function BookmarksPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const userId = user?.id;

  if (!userId) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
          <p className="text-sm text-[var(--muted)]">Please sign in to view bookmarks.</p>
        </main>
        <Footer />
      </div>
    );
  }

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId },
    include: {
      signal: {
        include: {
          article: {
            include: { source: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
        <h1 className="text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
          Bookmarks
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {bookmarks.length} saved signal{bookmarks.length !== 1 ? "s" : ""}
        </p>

        <div className="mt-8 divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {bookmarks.map((bookmark) => {
            const signal = bookmark.signal;
            return (
              <Link
                key={bookmark.id}
                href={`/news/${signal.slug}`}
                className="grid gap-4 py-5 transition hover:bg-[var(--muted-soft)] md:grid-cols-[1fr_72px]"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                    <span className="font-semibold tracking-[0.08em] uppercase">
                      {signal.category}
                    </span>
                    <span>&middot;</span>
                    <span>{signal.article.source.name}</span>
                  </div>
                  <h3 className="mt-2 text-lg leading-snug text-[var(--foreground)]">
                    {signal.article.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-[var(--muted)]">
                    {signal.summary}
                  </p>
                </div>
                <div className="font-mono text-2xl text-[var(--score)]">
                  {Math.round(signal.overallScore)}
                </div>
              </Link>
            );
          })}

          {bookmarks.length === 0 && (
            <div className="py-12 text-center text-sm text-[var(--muted)]">
              No bookmarks yet. Click the bookmark icon on any signal to save it.
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
