"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SignalList } from "@/components/signal/SignalList";

interface Suggestion {
  type: "topic" | "trend" | "query";
  name: string;
  slug?: string;
}

interface SearchResult {
  signals: any[];
  total: number;
  page: number;
  limit: number;
}

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [sortBy, setSortBy] = useState(searchParams.get("sortBy") || "relevance");
  const [from, setFrom] = useState(searchParams.get("from") || "");
  const [to, setTo] = useState(searchParams.get("to") || "");
  const [minScore, setMinScore] = useState(searchParams.get("minScore") || "");
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await fetch(`/api/search/autocomplete?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setSuggestions(data.suggestions || []);
    } catch {
      setSuggestions([]);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchSuggestions(query), 300);
    return () => clearTimeout(timer);
  }, [query, fetchSuggestions]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const doSearch = useCallback(
    async (
      q: string,
      cat: string,
      sort: string,
      page: number = 1,
      fromDate: string = from,
      toDate: string = to,
      score: string = minScore
    ) => {
      if (!q.trim()) {
        setResults(null);
        return;
      }
      setLoading(true);
      try {
        const params = new URLSearchParams({ q, sortBy: sort, page: String(page) });
        if (cat) params.set("category", cat);
        if (fromDate) params.set("from", fromDate);
        if (toDate) params.set("to", toDate);
        if (score) params.set("minScore", score);
        const res = await fetch(`/api/search?${params}`);
        const data = await res.json();
        setResults(data);
        fetch("/api/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ eventType: "search_query", searchQuery: q }),
        }).catch(() => {});
      } catch {
        setResults(null);
      } finally {
        setLoading(false);
      }
    },
    [from, minScore, to]
  );

  useEffect(() => {
    const q = searchParams.get("q");
    const cat = searchParams.get("category") || "";
    const sort = searchParams.get("sortBy") || "relevance";
    const fromParam = searchParams.get("from") || "";
    const toParam = searchParams.get("to") || "";
    const scoreParam = searchParams.get("minScore") || "";
    if (q) {
      setQuery(q);
      setCategory(cat);
      setSortBy(sort);
      setFrom(fromParam);
      setTo(toParam);
      setMinScore(scoreParam);
      doSearch(
        q,
        cat,
        sort,
        Number(searchParams.get("page") || "1"),
        fromParam,
        toParam,
        scoreParam
      );
    }
  }, [searchParams, doSearch]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setShowSuggestions(false);
    const params = new URLSearchParams({ q: query });
    if (category) params.set("category", category);
    if (sortBy !== "relevance") params.set("sortBy", sortBy);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (minScore) params.set("minScore", minScore);
    router.push(`/search?${params}`);
  }

  function handleSuggestionClick(s: Suggestion) {
    setShowSuggestions(false);
    if (s.type === "topic" && s.slug) {
      router.push(`/topic/${s.slug}`);
    } else if (s.type === "trend" && s.slug) {
      router.push(`/trends/${s.slug}`);
    } else {
      setQuery(s.name);
      const params = new URLSearchParams({ q: s.name });
      router.push(`/search?${params}`);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="relative flex gap-2">
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => query.length >= 2 && setShowSuggestions(true)}
            placeholder="Search signals, topics, trends..."
            className="flex-1 border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] focus:outline-none"
          />
          <button
            type="submit"
            className="bg-[var(--foreground)] px-6 py-3 text-sm font-medium text-[var(--background)] hover:opacity-90"
          >
            Search
          </button>

          {showSuggestions && suggestions.length > 0 && (
            <div
              ref={suggestionsRef}
              className="absolute top-full left-0 z-10 mt-1 w-full border border-[var(--border)] bg-[var(--background)]"
            >
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSuggestionClick(s)}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm hover:bg-[var(--muted-soft)]"
                >
                  <span
                    className={`px-2 py-0.5 text-[10px] font-medium tracking-[0.08em] uppercase ${
                      s.type === "topic"
                        ? "text-[var(--accent)]"
                        : s.type === "trend"
                          ? "text-[var(--score)]"
                          : "text-[var(--muted)]"
                    }`}
                  >
                    {s.type}
                  </span>
                  {s.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </form>

      <div className="mb-6 flex flex-wrap gap-3">
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            const params = new URLSearchParams({ q: query });
            if (e.target.value) params.set("category", e.target.value);
            if (sortBy !== "relevance") params.set("sortBy", sortBy);
            if (from) params.set("from", from);
            if (to) params.set("to", to);
            if (minScore) params.set("minScore", minScore);
            router.push(`/search?${params}`);
          }}
          className="border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="">All Categories</option>
          <option value="ai">AI</option>
          <option value="ev">EV</option>
          <option value="energy">Energy</option>
          <option value="climate_tech">Climate Tech</option>
          <option value="robotics">Robotics</option>
          <option value="semiconductors">Semiconductors</option>
          <option value="space">Space</option>
        </select>

        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
          aria-label="From date"
        />

        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
          aria-label="To date"
        />

        <input
          type="number"
          min="0"
          max="100"
          value={minScore}
          onChange={(e) => setMinScore(e.target.value)}
          placeholder="Min score"
          className="w-28 border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
        />

        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            const params = new URLSearchParams({ q: query });
            if (category) params.set("category", category);
            params.set("sortBy", e.target.value);
            if (from) params.set("from", from);
            if (to) params.set("to", to);
            if (minScore) params.set("minScore", minScore);
            router.push(`/search?${params}`);
          }}
          className="border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="relevance">Relevance</option>
          <option value="score">Score</option>
          <option value="date">Date</option>
        </select>
      </div>

      {loading && <div className="py-12 text-center text-sm text-[var(--muted)]">Searching...</div>}

      {!loading && results && (
        <>
          <p className="mb-4 text-xs text-[var(--muted)]">
            {results.total} result{results.total !== 1 ? "s" : ""} for &ldquo;{query}&rdquo;
          </p>
          <SignalList signals={results.signals} />

          {results.total > results.limit && (
            <div className="mt-6 flex justify-center gap-2">
              {Array.from({ length: Math.ceil(results.total / results.limit) }, (_, i) => i + 1)
                .filter(
                  (p) =>
                    Math.abs(p - results.page) <= 2 ||
                    p === 1 ||
                    p === Math.ceil(results.total / results.limit)
                )
                .map((p, i, arr) => (
                  <span key={p}>
                    {i > 0 && arr[i - 1] !== p - 1 && (
                      <span className="px-2 text-[var(--muted)]">...</span>
                    )}
                    <button
                      onClick={() => {
                        const params = new URLSearchParams({ q: query, page: String(p) });
                        if (category) params.set("category", category);
                        params.set("sortBy", sortBy);
                        if (from) params.set("from", from);
                        if (to) params.set("to", to);
                        if (minScore) params.set("minScore", minScore);
                        router.push(`/search?${params}`);
                      }}
                      className={`inline-block px-3 py-1 text-sm ${
                        p === results.page
                          ? "bg-[var(--foreground)] text-[var(--background)]"
                          : "border border-[var(--border)] text-[var(--muted)] hover:bg-[var(--muted-soft)]"
                      }`}
                    >
                      {p}
                    </button>
                  </span>
                ))}
            </div>
          )}
        </>
      )}

      {!loading && !results && (
        <div className="py-12 text-center text-sm text-[var(--muted)]">
          Enter a search query to find signals
        </div>
      )}
    </>
  );
}

export default function SearchPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        <h1 className="text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
          Search
        </h1>
        <Suspense
          fallback={<div className="py-12 text-center text-sm text-[var(--muted)]">Loading...</div>}
        >
          <SearchContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
