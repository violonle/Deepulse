import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
          <p className="text-sm text-[var(--muted)]">Please sign in to view settings.</p>
        </main>
        <Footer />
      </div>
    );
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    include: { interests: true },
  });

  const plan = dbUser?.plan || "free";

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
        <h1 className="text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
          Settings
        </h1>

        <section className="mt-8 border-b border-[var(--border)] pb-6">
          <h2 className="text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
            Profile
          </h2>
          <div className="mt-4 space-y-4">
            <div>
              <div className="text-[11px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">
                Email
              </div>
              <p className="mt-1 text-sm text-[var(--foreground)]">{user.email}</p>
            </div>
            <div>
              <div className="text-[11px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">
                Plan
              </div>
              <div className="mt-1 inline-block border border-[var(--border)] px-3 py-1.5 text-xs tracking-[0.08em] text-[var(--muted)] uppercase">
                {plan}
              </div>
            </div>
          </div>
        </section>

        <section className="mt-6 border-b border-[var(--border)] pb-6">
          <h2 className="text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
            Interests
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {dbUser?.interests.map((interest) => (
              <span
                key={interest.id}
                className="border border-[var(--accent)] px-3 py-1 text-xs text-[var(--accent)]"
              >
                {interest.category} ({Math.round(interest.weight * 100)}%)
              </span>
            ))}
            {(!dbUser?.interests || dbUser.interests.length === 0) && (
              <p className="text-sm text-[var(--muted)]">
                No interests tracked yet. Browse signals to build your profile.
              </p>
            )}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
            Newsletter
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Manage your newsletter preferences from the{" "}
            <a href="/settings/newsletter" className="text-[var(--link)] hover:underline">
              newsletter settings
            </a>
            .
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
