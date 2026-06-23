import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)] text-[var(--foreground)]">
      <Header />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-16">
        <div className="border-y border-[var(--border)] py-10">
          <div className="text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
            Access denied
          </div>
          <h1 className="editorial-headline mt-3 text-4xl leading-tight">
            Admin login is required.
          </h1>
          <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
            Administrators must sign in with a pre-created username and password before accessing
            the management console.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex bg-[var(--foreground)] px-5 py-3 text-sm font-medium text-[var(--background)]"
          >
            Back to briefing
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
