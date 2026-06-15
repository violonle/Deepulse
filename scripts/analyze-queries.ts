import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function explainAnalyze(query: string, params?: any[]) {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`Query: ${query.substring(0, 100)}...`);
  console.log('='.repeat(80));
  
  try {
    const result = await prisma.$queryRawUnsafe(
      `EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT) ${query}`,
      ...(params || [])
    ) as { 'QUERY PLAN': string }[];
    console.log(result.map((r) => r['QUERY PLAN']).join('\n'));
  } catch (error) {
    console.error('Error:', error);
  }
}

async function main() {
  console.log('Starting query performance analysis...\n');

  // Query 1: Homepage default signals (by overallScore, limit 30)
  await explainAnalyze(`
    SELECT s.id, s.slug, s.category, s.summary, s."overallScore", s.tags,
           a.title, a."publishedAt", src.name as "sourceName"
    FROM signals s
    JOIN articles a ON s."articleId" = a.id
    JOIN sources src ON a."sourceId" = src.id
    ORDER BY s."overallScore" DESC
    LIMIT 30
  `);

  // Query 2: Homepage latest signals (by createdAt, limit 10)
  await explainAnalyze(`
    SELECT s.id, s.slug, s.category, s.summary, s."overallScore", s.tags,
           a.title, a."publishedAt", src.name as "sourceName"
    FROM signals s
    JOIN articles a ON s."articleId" = a.id
    JOIN sources src ON a."sourceId" = src.id
    ORDER BY s."createdAt" DESC
    LIMIT 10
  `);

  // Query 3: Category page signals (filtered by category, by overallScore)
  await explainAnalyze(`
    SELECT s.id, s.slug, s.category, s.summary, s."overallScore", s.tags,
           a.title, a."publishedAt", src.name as "sourceName"
    FROM signals s
    JOIN articles a ON s."articleId" = a.id
    JOIN sources src ON a."sourceId" = src.id
    WHERE s.category = 'ai'
    ORDER BY s."overallScore" DESC
    LIMIT 50
  `);

  // Query 4: Trending page signals (by trendScore and createdAt)
  await explainAnalyze(`
    SELECT s.id, s.slug, s.category, s.summary, s."overallScore", s.tags,
           a.title, a."publishedAt", src.name as "sourceName"
    FROM signals s
    JOIN articles a ON s."articleId" = a.id
    JOIN sources src ON a."sourceId" = src.id
    ORDER BY s."trendScore" DESC, s."createdAt" DESC
    LIMIT 50
  `);

  // Query 5: Signal detail page (by slug)
  await explainAnalyze(`
    SELECT s.*, a.title, a.url, a."publishedAt",
           src.name as "sourceName", src."homepageUrl" as "sourceHomepageUrl"
    FROM signals s
    JOIN articles a ON s."articleId" = a.id
    JOIN sources src ON a."sourceId" = src.id
    WHERE s.slug = 'test-signal'
  `);

  // Query 6: Related signals (same category, exclude current)
  await explainAnalyze(`
    SELECT s.id, s.slug, s.category, s.summary, s."overallScore", s.tags,
           a.title, a."publishedAt", src.name as "sourceName"
    FROM signals s
    JOIN articles a ON s."articleId" = a.id
    JOIN sources src ON a."sourceId" = src.id
    WHERE s.category = 'ai' AND s.id != '00000000-0000-0000-0000-000000000000'
    ORDER BY s."overallScore" DESC
    LIMIT 5
  `);

  // Query 7: Topic page signals (by topic slug)
  await explainAnalyze(`
    SELECT s.id, s.slug, s.category, s.summary, s."overallScore", s.tags,
           a.title, a."publishedAt", src.name as "sourceName"
    FROM signals s
    JOIN articles a ON s."articleId" = a.id
    JOIN sources src ON a."sourceId" = src.id
    JOIN topic_signals ts ON s.id = ts."signalId"
    JOIN topics t ON ts."topicId" = t.id
    WHERE t.slug = 'artificial-intelligence'
    ORDER BY s."createdAt" DESC
    LIMIT 30
  `);

  // Query 8: Check index usage
  console.log('\n' + '='.repeat(80));
  console.log('Index Usage Statistics');
  console.log('='.repeat(80));
  
  const indexStats = await prisma.$queryRaw`
    SELECT 
      schemaname,
      tablename,
      indexname,
      idx_scan as index_scans,
      idx_tup_read as tuples_read,
      idx_tup_fetch as tuples_fetched
    FROM pg_stat_user_indexes 
    WHERE schemaname = 'public'
    ORDER BY idx_scan DESC
  `;
  
  console.table(indexStats);

  // Query 9: Table statistics
  console.log('\n' + '='.repeat(80));
  console.log('Table Statistics');
  console.log('='.repeat(80));
  
  const tableStats = await prisma.$queryRaw`
    SELECT 
      schemaname,
      tablename,
      seq_scan as sequential_scans,
      seq_tup_read as tuples_read_seq,
      idx_scan as index_scans,
      idx_tup_fetch as tuples_fetched_idx,
      n_live_tup as live_tuples,
      n_dead_tup as dead_tuples
    FROM pg_stat_user_tables 
    WHERE schemaname = 'public'
    ORDER BY n_live_tup DESC
  `;
  
  console.table(tableStats);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
