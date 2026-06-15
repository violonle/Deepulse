import { NextResponse } from "next/server";
import { getAutocomplete } from "@/lib/search";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";

  try {
    const result = await getAutocomplete(q);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Autocomplete failed:", error);
    return NextResponse.json({ suggestions: [] });
  }
}
