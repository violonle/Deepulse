export default function AdminSignInLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--muted-soft)]">
      {children}
    </div>
  );
}
