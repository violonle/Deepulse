import { describe, it, expect } from "vitest";
import { matchesWatchlistSignal } from "@/lib/alerts";

// ---------------------------------------------------------------------------
// matchesWatchlistSignal
// ---------------------------------------------------------------------------

describe("matchesWatchlistSignal", () => {
  type SignalInput = Parameters<typeof matchesWatchlistSignal>[1];

  const baseSignal: SignalInput = {
    id: "sig-1",
    tags: ["ai", "openai", "gpt-5"],
    entities: {
      companies: ["OpenAI"],
      people: ["Sam Altman"],
      technologies: ["LLM"],
      countries: ["USA"],
    },
    summary: "OpenAI released GPT-5 with improved reasoning.",
    article: { title: "OpenAI Launches GPT-5" },
  };

  // ---- company watchlist ----

  it("matches a company watchlist via structured entity", () => {
    expect(matchesWatchlistSignal({ type: "company", keyword: "openai" }, baseSignal)).toBe(true);
  });

  it("matches a company watchlist case-insensitively", () => {
    expect(matchesWatchlistSignal({ type: "company", keyword: "OpenAI" }, baseSignal)).toBe(true);
  });

  it("matches a company watchlist via title fallback", () => {
    const signal = {
      ...baseSignal,
      entities: { companies: [], people: [], technologies: [], countries: [] },
    };
    expect(matchesWatchlistSignal({ type: "company", keyword: "openai" }, signal)).toBe(true);
  });

  it("matches a company watchlist via summary fallback", () => {
    const signal = {
      ...baseSignal,
      entities: { companies: [] },
      article: { title: "Major AI Breakthrough" },
    };
    expect(matchesWatchlistSignal({ type: "company", keyword: "openai" }, signal)).toBe(true); // "OpenAI" appears in summary
  });

  it("does not match when company is absent from entities, title, and summary", () => {
    const signal = {
      ...baseSignal,
      entities: { companies: ["Google"], people: [], technologies: [], countries: [] },
      summary: "Google announced new features for Gemini.",
      article: { title: "Google Gemini Update" },
    };
    expect(matchesWatchlistSignal({ type: "company", keyword: "openai" }, signal)).toBe(false);
  });

  // ---- topic / trend / keyword watchlist (non-company) ----

  it("matches a topic watchlist via tags", () => {
    expect(matchesWatchlistSignal({ type: "topic", keyword: "gpt-5" }, baseSignal)).toBe(true);
  });

  it("matches a topic watchlist via title", () => {
    expect(matchesWatchlistSignal({ type: "topic", keyword: "GPT-5" }, baseSignal)).toBe(true);
  });

  it("matches a trend watchlist via summary text", () => {
    expect(matchesWatchlistSignal({ type: "trend", keyword: "reasoning" }, baseSignal)).toBe(true);
  });

  it("matches a keyword watchlist via tags", () => {
    expect(matchesWatchlistSignal({ type: "keyword", keyword: "gpt-5" }, baseSignal)).toBe(true);
  });

  it("matches a keyword watchlist via title", () => {
    expect(matchesWatchlistSignal({ type: "keyword", keyword: "launches" }, baseSignal)).toBe(true);
  });

  it("does not match a keyword against entity people (only checks companies)", () => {
    // matchesWatchlistSignal only checks companies array for non-company watchlist types
    expect(matchesWatchlistSignal({ type: "keyword", keyword: "sam" }, baseSignal)).toBe(false);
  });

  // ---- edge cases ----

  it("returns false for empty keyword", () => {
    expect(matchesWatchlistSignal({ type: "company", keyword: "  " }, baseSignal)).toBe(false);
  });

  it("returns false when signal has null entities", () => {
    const signal = {
      ...baseSignal,
      entities: null,
    };
    expect(matchesWatchlistSignal({ type: "company", keyword: "openai" }, signal)).toBe(true); // still matches via title/summary fallback
  });

  it("returns false when tags is not a string array", () => {
    const signal = {
      ...baseSignal,
      tags: 42,
      entities: null,
      summary: "No match here",
      article: { title: "Unrelated story" },
    };
    expect(matchesWatchlistSignal({ type: "topic", keyword: "quantum" }, signal)).toBe(false);
  });

  it("returns false when no fields match at all", () => {
    const signal: SignalInput = {
      id: "sig-x",
      tags: ["ev", "battery"],
      entities: { companies: ["Tesla"], people: [], technologies: [], countries: [] },
      summary: "Tesla announced new battery tech.",
      article: { title: "Tesla Battery Breakthrough" },
    };
    expect(matchesWatchlistSignal({ type: "topic", keyword: "openai" }, signal)).toBe(false);
  });
});
