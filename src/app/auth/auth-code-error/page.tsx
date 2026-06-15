import Link from "next/link";

export default function AuthCodeError() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <div className="mb-12">
          <Link href="/" className="editorial-headline text-3xl font-bold">
            Deepulse
          </Link>
        </div>
        <h1 className="text-xs font-semibold tracking-[0.16em] text-[var(--risk)] uppercase">
          Authentication Error
        </h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          There was an error authenticating your account. Please try again.
        </p>
        <Link
          href="/sign-in"
          className="mt-6 inline-block bg-[var(--foreground)] px-5 py-3 text-sm font-medium text-[var(--background)] hover:opacity-90"
        >
          Back to Sign In
        </Link>
      </div>
    </main>
  );
}
