"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function AdminSignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // 1. 登录
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (!authData.user) {
      setError("Login failed: No user");
      setLoading(false);
      return;
    }

    console.log("User logged in:", authData.user.id);

    // 2. 检查管理员
    try {
      const res = await fetch("/api/admin/verify-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: authData.user.id }),
      });

      if (res.ok) {
        // 立即跳转
        window.location.replace("/admin");
        return;
      } else {
        await supabase.auth.signOut();
        setError("You are not an administrator");
      }
    } catch (err) {
      console.error("Verify admin error:", err);
      setError("Failed to verify admin status");
    }

    setLoading(false);
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-12">
        <Link href="/" className="text-3xl font-bold">
          Deepulse
        </Link>
      </div>

      <h1 className="mb-2 text-sm font-semibold tracking-[0.16em] text-gray-500 uppercase">
        Admin Login
      </h1>
      <p className="mb-8 text-sm text-gray-500">Sign in with your administrator account</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-xs font-medium tracking-[0.08em] text-gray-500 uppercase"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border border-gray-300 px-3 py-2.5 text-sm"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-xs font-medium tracking-[0.08em] text-gray-500 uppercase"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="w-full border border-gray-300 px-3 py-2.5 text-sm"
            placeholder="At least 6 characters"
          />
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black px-4 py-3 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="mt-8 text-center text-xs text-gray-500">
        <Link href="/" className="text-blue-500 hover:underline">
          Back to home
        </Link>
      </p>
    </div>
  );
}
