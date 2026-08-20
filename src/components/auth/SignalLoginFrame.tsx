import type { ReactNode } from "react";

interface SignalLoginFrameProps {
  children: ReactNode;
}

const falconVideoUrl =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260813_052122_e77a27e6-17f1-4794-889b-3ceaa0e9e8cb.mp4";

export function SignalLoginFrame({ children }: SignalLoginFrameProps) {
  return (
    <section className="signal-login-frame" aria-label="Deepulse sign in">
      <div className="signal-login-frame__hero">
        <video
          className="signal-login-frame__video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/falcon-poster.webp"
          aria-label="Peregrine falcon diving at high speed"
        >
          <source src={falconVideoUrl} type="video/mp4" />
        </video>
        <div className="signal-login-frame__scrim" aria-hidden="true" />
        <div className="signal-login-frame__hero-copy">
          <h2>Quickly Discover Tech Signals</h2>
        </div>
      </div>
      <div className="signal-login-frame__auth">{children}</div>
    </section>
  );
}
