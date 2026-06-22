import { describe, it, expect } from "vitest";
import { calculateRecencyScore, calculateOverallScore } from "@/lib/ranking";

describe("calculateRecencyScore", () => {
  it("returns 100 for articles published within 24 hours", () => {
    const now = new Date();
    const published = new Date(now.getTime() - 12 * 60 * 60 * 1000); // 12h ago
    expect(calculateRecencyScore(published)).toBe(100);
  });

  it("returns 100 for articles published exactly 24 hours ago", () => {
    const now = new Date();
    const published = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    expect(calculateRecencyScore(published)).toBe(100);
  });

  it("returns a value between 70 and 100 for articles 24-72 hours old", () => {
    const now = new Date();
    const published = new Date(now.getTime() - 48 * 60 * 60 * 1000); // 2 days
    const score = calculateRecencyScore(published);
    expect(score).toBeGreaterThan(69);
    expect(score).toBeLessThanOrEqual(100);
  });

  it("returns exactly 70 for articles 72 hours old", () => {
    const now = new Date();
    const published = new Date(now.getTime() - 72 * 60 * 60 * 1000);
    const score = calculateRecencyScore(published);
    expect(score).toBeCloseTo(70, 0);
  });

  it("returns a value between 40 and 70 for articles 3-7 days old", () => {
    const now = new Date();
    const published = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000); // 5 days
    const score = calculateRecencyScore(published);
    expect(score).toBeGreaterThan(39);
    expect(score).toBeLessThanOrEqual(70);
  });

  it("returns a value between 10 and 40 for articles 7-14 days old", () => {
    const now = new Date();
    const published = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000); // 10 days
    const score = calculateRecencyScore(published);
    expect(score).toBeGreaterThan(9);
    expect(score).toBeLessThanOrEqual(40);
  });

  it("returns 10 for articles older than 14 days", () => {
    const now = new Date();
    const published = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 days
    expect(calculateRecencyScore(published)).toBe(10);
  });

  it("returns decreasing scores as articles age", () => {
    const now = new Date();
    const s1 = calculateRecencyScore(new Date(now.getTime() - 1 * 60 * 60 * 1000));
    const s2 = calculateRecencyScore(new Date(now.getTime() - 48 * 60 * 60 * 1000));
    const s3 = calculateRecencyScore(new Date(now.getTime() - 120 * 60 * 60 * 1000));
    const s4 = calculateRecencyScore(new Date(now.getTime() - 240 * 60 * 60 * 1000));
    const s5 = calculateRecencyScore(new Date(now.getTime() - 720 * 60 * 60 * 1000));
    expect(s1).toBeGreaterThan(s2);
    expect(s2).toBeGreaterThan(s3);
    expect(s3).toBeGreaterThan(s4);
    expect(s4).toBeGreaterThan(s5);
  });
});

describe("calculateOverallScore", () => {
  it("applies correct weights: importance*0.4 + novelty*0.2 + trend*0.2 + recency*0.2", () => {
    const score = calculateOverallScore({
      importance: 80,
      novelty: 60,
      trend: 50,
      recency: 100,
    });
    // 80*0.4 + 60*0.2 + 50*0.2 + 100*0.2 = 32+12+10+20 = 74
    expect(score).toBeCloseTo(74, 5);
  });

  it("returns 0 when all scores are 0", () => {
    expect(calculateOverallScore({ importance: 0, novelty: 0, trend: 0, recency: 0 })).toBe(0);
  });

  it("returns 100 when all scores are 100", () => {
    expect(
      calculateOverallScore({ importance: 100, novelty: 100, trend: 100, recency: 100 })
    ).toBeCloseTo(100, 5);
  });

  it("weights importance at 40% — dominates other factors", () => {
    const highImportance = calculateOverallScore({
      importance: 100,
      novelty: 0,
      trend: 0,
      recency: 0,
    });
    const highNovelty = calculateOverallScore({
      importance: 0,
      novelty: 100,
      trend: 0,
      recency: 0,
    });
    expect(highImportance).toBe(40);
    expect(highNovelty).toBe(20);
    expect(highImportance).toBeGreaterThan(highNovelty);
  });

  it("produces equal contribution from novelty, trend, and recency", () => {
    const fromNovelty = calculateOverallScore({ importance: 0, novelty: 50, trend: 0, recency: 0 });
    const fromTrend = calculateOverallScore({ importance: 0, novelty: 0, trend: 50, recency: 0 });
    const fromRecency = calculateOverallScore({ importance: 0, novelty: 0, trend: 0, recency: 50 });
    expect(fromNovelty).toBeCloseTo(fromTrend, 5);
    expect(fromTrend).toBeCloseTo(fromRecency, 5);
  });
});
