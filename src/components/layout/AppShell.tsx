import Link from "next/link";
import { Search } from "lucide-react";
import { AppSidebar } from "./AppSidebar";
import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "@/components/auth/UserMenu";

export function AppShell({
  children,
  rail,
}: {
  children: React.ReactNode;
  rail?: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="flex">
        <AppSidebar />
        <main className="min-w-0 flex-1 px-5 py-6 lg:px-8">
          <header className="mb-7 flex flex-col gap-4 border-b border-[var(--border)] pb-6 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center justify-between lg:hidden">
              <Link href="/" className="editorial-headline text-3xl">
                Deepulse
              </Link>
              <UserMenu />
            </div>
            <div className="hidden lg:block">
              <div className="text-sm text-[var(--muted)]">
                {new Intl.DateTimeFormat("en", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                }).format(new Date())}
              </div>
              <div className="mt-1 text-sm text-[var(--muted)]">Intelligence edition</div>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/search"
                className="flex h-10 min-w-0 items-center gap-3 rounded-md border border-[var(--border)] px-3 text-sm text-[var(--muted)] transition hover:border-[var(--border-strong)] sm:w-[360px]"
              >
                <Search className="h-4 w-4" />
                <span className="truncate">Search signals, companies, topics...</span>
              </Link>
              <ThemeToggle />
              <div className="hidden lg:block">
                <UserMenu />
              </div>
            </div>
          </header>
          {children}
        </main>
        {rail ? (
          <aside className="hidden w-[340px] shrink-0 border-l border-[var(--border)] px-5 py-6 xl:block">
            {rail}
          </aside>
        ) : null}
      </div>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  meta,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <section className="border-y border-[var(--border)] py-9">
      {eyebrow && (
        <div className="text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
          {eyebrow}
        </div>
      )}
      <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="editorial-headline max-w-4xl text-4xl leading-tight text-[var(--foreground)] md:text-5xl">
            {title}
          </h1>
          {description && (
            <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)]">{description}</p>
          )}
          {meta && <div className="mt-4">{meta}</div>}
        </div>
        {actions}
      </div>
    </section>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-md border border-dashed border-[var(--border)] p-10 text-center">
      <div className="editorial-headline text-2xl text-[var(--foreground)]">{title}</div>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[var(--muted)]">{description}</p>
    </div>
  );
}

export function InfoRail({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-6">
      {title && <h2 className="text-sm font-semibold tracking-[0.12em] uppercase">{title}</h2>}
      {children}
    </div>
  );
}

export function RailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-[var(--border)] pb-5">
      <h3 className="text-sm font-semibold tracking-[0.12em] uppercase">{title}</h3>
      <div className="mt-4 text-sm leading-6 text-[var(--muted)]">{children}</div>
    </section>
  );
}
