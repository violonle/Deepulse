import { AuthForm } from "@/components/auth/AuthForm";
import { SignalLoginFrame } from "@/components/auth/SignalLoginFrame";

export default function SignInPage() {
  return (
    <main className="sign-in-page">
      <SignalLoginFrame>
        <AuthForm type="signin" />
      </SignalLoginFrame>
    </main>
  );
}
