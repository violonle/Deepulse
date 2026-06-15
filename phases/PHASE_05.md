# Phase 5 — AI Pipeline

> Goal: Process articles through AI to generate signals with summary, tags, scores, and entities.

---

## Dependencies

- Phase 4 (RSS System)

---

## Deliverables

| # | Item | Description |
|---|------|-------------|
| 1 | AI Worker | BullMQ worker processing articles |
| 2 | Classification | Category assignment per article |
| 3 | Summary | 100–150 word summary |
| 4 | Why It Matters | 3–5 bullet points |
| 5 | Tag Extraction | 3–10 tags per article |
| 6 | Entity Extraction | Companies, people, technologies, countries |
| 7 | Scoring | 4-dimension scoring (importance, novelty, trend, recency) + overall formula |
| 8 | Signal Creation | Write signals to PostgreSQL |
| 9 | Topic/Trend Mapping | Auto-link signals to topics and trends |

---

## Technical Specifications

### Queue Configuration

```typescript
// BullMQ queue: ai-pipeline
// Worker: src/workers/ai-pipeline.worker.ts
// Trigger: on article.status = 'pending'
```

### AI Processing Flow

```
1. Pick article WHERE status = 'pending'
2. Update status → 'processing'
3. Send to OpenAI with prompt:
   - Input: article title + URL (fetch page content for context)
   - Tasks: classify, summarize, extract entities, score
4. Parse AI response
5. Create signal record
6. Map entities → topics (topic_signals)
7. Map entities → trends (trend_signals)
8. Update article status → 'processed'
9. Log to ai_pipeline_logs
```

### AI Prompt Design

```typescript
const SYSTEM_PROMPT = `You are TechPulse AI, an intelligence analyst for the tech industry.

Analyze the following article and output a JSON object with:
1. category: one of [ai, ev, energy, climate_tech, robotics, semiconductors, space]
2. summary: 100-150 word objective summary
3. why_it_matters: array of 3-5 bullet points explaining impact
4. tags: array of 3-10 relevant tags
5. entities: { companies: [], people: [], technologies: [], countries: [] }
6. scores: { importance: 0-100, novelty: 0-100, trend: 0-100, recency: 0-100 }

Be objective. Do not copy original text. Focus on impact and significance.`;
```

### Scoring Rules

| Score | Range | Rules |
|-------|-------|-------|
| Importance | 0–100 | Industry impact, market significance, scale of announcement |
| Novelty | 0–100 | First-time info = 90+, repeated coverage = 20- |
| Trend | 0–100 | Alignment with hot trends (AI agents, batteries, etc.) |
| Recency | 0–100 | 24h = 100, 3d = 70, 7d = 40, 14d = 20, 30d+ = 10 |
| Overall | formula | `importance×0.4 + novelty×0.2 + trend×0.2 + recency×0.2` |

**Scoring Rubrics (per AI_PIPELINE.md):**

- **Importance 90–100:** Major industry event, affects multiple companies
- **Importance 50–69:** Notable news, moderate market impact
- **Novelty 90–100:** First report, breaking news
- **Novelty 30–49:** Follow-up coverage, already known
- **Trend 90–100:** Directly about top trending topic
- **Recency:** Linear decay from 100 (24h) → 10 (14d+)

### Entity → Topic Mapping

```typescript
// After AI extraction, match entities to topics:
// - Exact match: "OpenAI" → topic "openai"
// - Partial match: "GPT-5" → tag "OpenAI" → topic "openai"
// - No match: create tag but skip topic mapping
```

### Entity → Trend Mapping

```typescript
// Match extracted technologies/keywords to trends:
// - "AI Agents" entity → trend "ai-agents"
// - "solid state battery" → trend "solid-state-batteries"
```

### Model Selection

| Priority | Model | Usage |
|----------|-------|-------|
| Primary | GPT-5 | All processing |
| Fallback | GPT-5-mini | When GPT-5 fails or rate-limited |

---

## Tasks

- [ ] Create AI pipeline queue
- [ ] Create AI pipeline worker
- [ ] Design classification prompt
- [ ] Design summary prompt
- [ ] Design Why It Matters prompt
- [ ] Design entity extraction prompt
- [ ] Design scoring prompt
- [ ] Implement combined AI prompt (single call)
- [ ] Parse AI JSON response
- [ ] Validate response structure
- [ ] Create signal record
- [ ] Implement topic mapping
- [ ] Implement trend mapping
- [ ] Update topic.signal_count
- [ ] Update trend.signal_count
- [ ] Log to ai_pipeline_logs (tokens, duration, model)
- [ ] Handle AI failures with retry (3x)
- [ ] Fallback to GPT-5-mini on primary failure
- [ ] Test with 50 articles
- [ ] Verify signals created correctly
- [ ] Verify topic/trend mappings correct

---

## Acceptance Criteria

- [ ] All pending articles processed within 5 minutes
- [ ] Every signal has: category, summary, why_it_matters, tags, entities, scores
- [ ] Overall score calculated correctly
- [ ] Topic mappings created for matched entities
- [ ] Trend mappings created for matched entities
- [ ] AI logs record model, tokens, duration
- [ ] Failed articles retried 3x then marked failed
- [ ] Processing rate: 50+ articles/minute

---

## Output

AI pipeline processing articles into signals with full metadata and entity mappings.
