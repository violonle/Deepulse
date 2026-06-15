import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rssFetchQueue } from "@/lib/queues";
import { requireAdminApi } from "@/lib/admin";

export async function POST() {
  const adminError = await requireAdminApi();
  if (adminError) return adminError;

  try {
    const sources = await prisma.source.findMany({
      where: { active: true },
    });

    let queued = 0;
    for (const source of sources) {
      const jobs = await rssFetchQueue.getJobs(["waiting", "active", "delayed"]);
      const alreadyQueued = jobs.some((job) => job.data.sourceId === source.id);

      if (!alreadyQueued) {
        await rssFetchQueue.add("fetch-rss", { sourceId: source.id });
        queued++;
      }
    }

    return NextResponse.json({
      success: true,
      queued,
      total: sources.length,
    });
  } catch (error) {
    console.error("Failed to trigger RSS fetch:", error);
    return NextResponse.json({ error: "Failed to trigger fetch" }, { status: 500 });
  }
}
