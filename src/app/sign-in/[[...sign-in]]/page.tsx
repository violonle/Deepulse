import { AuthForm } from "@/components/auth/AuthForm";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <AuthForm type="signin" />
    </main>
  );
}
