import { describe, expect, it } from "vitest";
import { parseDailyDigestContent } from "@/lib/daily-digest";

describe("parseDailyDigestContent", () => {
  const content = {
    overview: "Three signals matter today.",
    sections: [{ title: "AI", items: [] }],
    highlights: ["A major model launch"],
  };

  it("reads native JSON content", () => {
    expect(parseDailyDigestContent(content)).toEqual(content);
  });

  it("reads legacy stringified JSON content", () => {
    expect(parseDailyDigestContent(JSON.stringify(content))).toEqual(content);
  });

  it("falls back for malformed content", () => {
    expect(parseDailyDigestContent("not-json")).toEqual({
      overview: "",
      sections: [],
      highlights: [],
    });
  });
});
