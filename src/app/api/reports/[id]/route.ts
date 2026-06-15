import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const report = await prisma.trendReport.findUnique({
    where: { id },
    include: {
      trend: {
        include: {
          trendSignals: {
            include: {
              signal: {
                include: {
                  article: {
                    include: { source: true },
                  },
                },
              },
            },
            take: 10,
          },
        },
      },
    },
  });

  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  return NextResponse.json({ report });
}
