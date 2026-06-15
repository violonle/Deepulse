import { prisma } from "@/lib/prisma";
import { rssFetchQueue } from "@/lib/queues";

export async function scheduleRssFetches() {
  const sources = await prisma.source.findMany({
    where: { active: true },
    select: { id: true, name: true },
  });

  console.log(`[RSS Scheduler] Scheduling fetches for ${sources.length} sources`);

  for (const source of sources) {
    const jobs = await rssFetchQueue.getJobs(["waiting", "active", "delayed"]);
    const alreadyQueued = jobs.some((job) => job.data.sourceId === source.id);

    if (!alreadyQueued) {
      await rssFetchQueue.add(
        "fetch-rss",
        { sourceId: source.id },
        {
          jobId: `rss-fetch-${source.id}-${Date.now()}`,
        }
      );
    }
  }

  return { scheduled: sources.length };
}
