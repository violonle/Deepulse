"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminSignInPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        setLoading(false);
        return;
      }

      const redirect = new URLSearchParams(window.location.search).get("redirect");
      router.replace(redirect?.startsWith("/admin") ? redirect : "/admin");
    } catch (err) {
      console.error("Login error:", err);
      setError("Failed to connect to server");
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
            htmlFor="username"
            className="mb-1.5 block text-xs font-medium tracking-[0.08em] text-gray-500 uppercase"
          >
            Username
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="w-full border border-gray-300 px-3 py-2.5 text-sm"
            placeholder="Enter username"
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
            placeholder="Enter password"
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
