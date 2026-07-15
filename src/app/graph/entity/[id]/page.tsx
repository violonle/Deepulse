import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AppShell, InfoRail, PageHeader, RailSection } from "@/components/layout/AppShell";

export const dynamic = "force-dynamic";

const TYPE_LABELS: Record<string, string> = {
  company: "Company",
  product: "Product",
  technology: "Technology",
  person: "Person",
  event: "Event",
};

export default async function EntityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const entity = await prisma.entity.findUnique({
    where: { id },
    include: {
      outgoingRelations: { include: { toEntity: true }, orderBy: { confidence: "desc" } },
      incomingRelations: { include: { fromEntity: true }, orderBy: { confidence: "desc" } },
      mentions: {
        include: {
          article: {
            select: {
              title: true,
              url: true,
              publishedAt: true,
              source: { select: { name: true } },
              signal: { select: { slug: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 30,
      },
      _count: { select: { outgoingRelations: true, incomingRelations: true, mentions: true } },
    },
  });
  if (!entity) notFound();

  const related = [
    ...entity.outgoingRelations.map((relation) => ({
      id: relation.toEntity.id,
      name: relation.toEntity.name,
      type: relation.toEntity.type,
      relation: relation.relationType,
      confidence: relation.confidence,
    })),
    ...entity.incomingRelations.map((relation) => ({
      id: relation.fromEntity.id,
      name: relation.fromEntity.name,
      type: relation.fromEntity.type,
      relation: relation.relationType,
      confidence: relation.confidence,
    })),
  ];

  return (
    <AppShell
      rail={
        <InfoRail>
          <RailSection title="Entity Type">{TYPE_LABELS[entity.type] || entity.type}</RailSection>
          <RailSection title="Coverage">
            {entity._count.mentions} article mentions and {related.length} connected entities.
          </RailSection>
        </InfoRail>
      }
    >
      <div className="mx-auto max-w-4xl">
        <Link
          href="/graph"
          className="mb-5 inline-flex items-center gap-2 text-sm text-[var(--link)]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to News Graph
        </Link>
        <PageHeader
          eyebrow={TYPE_LABELS[entity.type] || entity.type}
          title={entity.name}
          description={
            entity.description || "Entity activity across the current news signal graph."
          }
        />

        <section className="mt-8">
          <h2 className="text-sm font-semibold tracking-[0.12em] uppercase">Connected entities</h2>
          {related.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--muted)]">No connected entities yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {related.map((item) => (
                <Link
                  key={`${item.id}-${item.relation}`}
                  href={`/graph/entity/${item.id}`}
                  className="flex items-center justify-between gap-4 py-3 text-sm hover:bg-[var(--muted-soft)]"
                >
                  <span className="font-medium">{item.name}</span>
                  <span className="text-xs text-[var(--muted)]">
                    {item.relation.replaceAll("_", " ")} / {Math.round(item.confidence * 100)}%
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="mt-10">
          <h2 className="text-sm font-semibold tracking-[0.12em] uppercase">Related signals</h2>
          {entity.mentions.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--muted)]">No related signals yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {entity.mentions.map((mention) => (
                <article key={mention.id} className="py-4">
                  <div className="flex items-start justify-between gap-4">
                    <Link
                      href={
                        mention.article.signal?.slug
                          ? `/news/${mention.article.signal.slug}`
                          : mention.article.url
                      }
                      className="text-sm font-medium hover:text-[var(--link)]"
                    >
                      {mention.article.title}
                    </Link>
                    <a
                      href={mention.article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open original source"
                      aria-label="Open original source"
                      className="text-[var(--muted)] hover:text-[var(--foreground)]"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                  <div className="mt-1 text-xs text-[var(--muted)]">
                    {mention.article.source.name} /{" "}
                    {mention.article.publishedAt.toLocaleDateString("en")}
                  </div>
                  {mention.context ? (
                    <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{mention.context}</p>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
