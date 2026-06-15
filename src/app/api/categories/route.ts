import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const CATEGORY_NAMES: Record<string, string> = {
  ai: "Artificial Intelligence",
  ev: "Electric Vehicles",
  energy: "Energy Transition",
  climate_tech: "Climate Technology",
  robotics: "Robotics",
  semiconductors: "Semiconductors",
  space: "Commercial Space",
};

export async function GET() {
  try {
    const counts = await prisma.signal.groupBy({
      by: ["category"],
      _count: { id: true },
    });

    const categories = counts.map((c) => ({
      slug: c.category,
      name: CATEGORY_NAMES[c.category] || c.category,
      signalCount: c._count.id,
    }));

    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}
