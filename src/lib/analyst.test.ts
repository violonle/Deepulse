import { describe, it, expect } from "vitest";
import { buildFallbackAnswer, buildCitations, type AnalystContext } from "@/lib/analyst";

// ---------------------------------------------------------------------------
// buildFallbackAnswer
// ---------------------------------------------------------------------------

describe("buildFallbackAnswer", () => {
  it("includes the question", () => {
    const ctx: AnalystContext = {
      query: "What happened in AI this week?",
      signals: [],
      trends: [],
      reports: [],
    };
    const answer = buildFallbackAnswer(ctx);
    expect(answer).toContain("What happened in AI this week?");
  });

  it("reports no signals when list is empty", () => {
    const ctx: AnalystContext = {
      query: "test",
      signals: [],
      trends: [],
      reports: [],
    };
    const answer = buildFallbackAnswer(ctx);
    expect(answer).toContain("no direct signal match was found");
  });

  it("reports no trends when list is empty", () => {
    const ctx: AnalystContext = {
      query: "test",
      signals: [],
      trends: [],
      reports: [],
    };
    const answer = buildFallbackAnswer(ctx);
    expect(answer).toContain("no matching active trend");
  });

  it("shows up to 3 signal titles when signals exist", () => {
    const ctx: AnalystContext = {
      query: "AI agents",
      signals: [
        {
          id: "1",
          slug: "s1",
          title: "Signal One",
          summary: "A",
          overallScore: 80,
          source: "TechCrunch",
        },
        {
          id: "2",
          slug: "s2",
          title: "Signal Two",
          summary: "B",
          overallScore: 75,
          source: "TheVerge",
        },
        {
          id: "3",
          slug: "s3",
          title: "Signal Three",
          summary: "C",
          overallScore: 70,
          source: "Ars",
        },
        {
          id: "4",
          slug: "s4",
          title: "Signal Four",
          summary: "D",
          overallScore: 65,
          source: "Wired",
        },
      ],
      trends: [],
      reports: [],
    };
    const answer = buildFallbackAnswer(ctx);
    expect(answer).toContain("Signal One");
    expect(answer).toContain("Signal Two");
    expect(answer).toContain("Signal Three");
    // 4th signal should NOT appear (limited to 3)
    expect(answer).not.toContain("Signal Four");
  });

  it("shows trend names with momentum scores", () => {
    const ctx: AnalystContext = {
      query: "battery tech",
      signals: [],
      trends: [
        {
          id: "t1",
          slug: "battery-tech",
          name: "Battery Tech",
          momentumScore: 72.5,
          signalCount: 15,
        },
        { id: "t2", slug: "nuclear", name: "Nuclear Energy", momentumScore: 58.3, signalCount: 8 },
      ],
      reports: [],
    };
    const answer = buildFallbackAnswer(ctx);
    expect(answer).toContain("Battery Tech");
    expect(answer).toContain("73"); // Math.round(72.5) = 73
    expect(answer).toContain("Nuclear Energy");
  });

  it("always includes the fallback disclaimer", () => {
    const ctx: AnalystContext = {
      query: "test",
      signals: [
        { id: "1", slug: "s1", title: "Hello", summary: "A", overallScore: 80, source: "Src" },
      ],
      trends: [{ id: "t1", slug: "ai", name: "AI", momentumScore: 60, signalCount: 5 }],
      reports: [],
    };
    const answer = buildFallbackAnswer(ctx);
    expect(answer).toContain("AI analysis unavailable");
  });
});

// ---------------------------------------------------------------------------
// buildCitations
// ---------------------------------------------------------------------------

describe("buildCitations", () => {
  it("maps signals to citation entries with score", () => {
    const ctx: AnalystContext = {
      query: "test",
      signals: [
        {
          id: "s1",
          slug: "signal-1",
          title: "Test Signal",
          summary: "A",
          overallScore: 85.3,
          source: "TechCrunch",
        },
      ],
      trends: [],
      reports: [],
    };
    const citations = buildCitations(ctx);
    expect(citations.signals).toHaveLength(1);
    expect(citations.signals[0].id).toBe("s1");
    expect(citations.signals[0].slug).toBe("signal-1");
    expect(citations.signals[0].title).toBe("Test Signal");
    expect(citations.signals[0].source).toBe("TechCrunch");
    expect(citations.signals[0].score).toBe(85.3);
  });

  it("maps trends to citation entries", () => {
    const ctx: AnalystContext = {
      query: "test",
      signals: [],
      trends: [
        { id: "t1", slug: "ai-agents", name: "AI Agents", momentumScore: 78, signalCount: 12 },
      ],
      reports: [],
    };
    const citations = buildCitations(ctx);
    expect(citations.trends).toHaveLength(1);
    expect(citations.trends[0].name).toBe("AI Agents");
    expect(citations.trends[0].momentumScore).toBe(78);
  });

  it("maps reports to citation entries", () => {
    const ctx: AnalystContext = {
      query: "test",
      signals: [],
      trends: [],
      reports: [
        { id: "r1", trendName: "Battery Tech", summary: "Report summary", period: "thirty_days" },
      ],
    };
    const citations = buildCitations(ctx);
    expect(citations.reports).toHaveLength(1);
    expect(citations.reports[0].trend).toBe("Battery Tech");
    expect(citations.reports[0].period).toBe("thirty_days");
  });

  it("returns empty arrays when no data exists", () => {
    const ctx: AnalystContext = {
      query: "test",
      signals: [],
      trends: [],
      reports: [],
    };
    const citations = buildCitations(ctx);
    expect(citations.signals).toEqual([]);
    expect(citations.trends).toEqual([]);
    expect(citations.reports).toEqual([]);
  });
});
