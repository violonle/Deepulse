import { describe, expect, it } from "vitest";
import { buildCooccurrencePairs, extractEntitySeeds } from "@/lib/news-graph";

describe("extractEntitySeeds", () => {
  it("normalizes and deduplicates supported AI entities", () => {
    expect(
      extractEntitySeeds({
        companies: [" OpenAI ", "openai", "NVIDIA"],
        people: ["Sam Altman"],
        technologies: [" Large   language models "],
        countries: ["United States"],
      })
    ).toEqual([
      { name: "OpenAI", type: "company" },
      { name: "NVIDIA", type: "company" },
      { name: "Sam Altman", type: "person" },
      { name: "Large language models", type: "technology" },
    ]);
  });

  it("returns no entities for malformed JSON", () => {
    expect(extractEntitySeeds(["OpenAI"])).toEqual([]);
  });
});

describe("buildCooccurrencePairs", () => {
  it("builds one stable pair for every entity combination", () => {
    expect(buildCooccurrencePairs([{ id: "c" }, { id: "a" }, { id: "b" }])).toEqual([
      [{ id: "a" }, { id: "c" }],
      [{ id: "b" }, { id: "c" }],
      [{ id: "a" }, { id: "b" }],
    ]);
  });
});
