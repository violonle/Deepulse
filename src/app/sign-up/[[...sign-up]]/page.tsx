import { AuthForm } from "@/components/auth/AuthForm";
import { SignalLoginFrame } from "@/components/auth/SignalLoginFrame";

export default function SignUpPage() {
  return (
    <main className="sign-in-page">
      <SignalLoginFrame>
        <AuthForm type="signup" />
      </SignalLoginFrame>
    </main>
  );
}
