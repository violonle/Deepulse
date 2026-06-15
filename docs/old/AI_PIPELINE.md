# TechPulse AI Pipeline

> Version: 1.0  
> Primary Model: OpenAI GPT-5  
> Fallback Model: GPT-5-mini

---

## Overview

AI Pipeline 是 TechPulse 的核心引擎。将原始文章转化为高价值 Signal。

```
Article (pending)
    ↓
┌───────────────────────────┐
│     AI Processing         │
│                           │
│  1. Categorize            │
│  2. Summarize             │
│  3. Why It Matters        │
│  4. Tag Extraction        │
│  5. Entity Extraction     │
│  6. Scoring               │
│                           │
└───────────────────────────┘
    ↓
Signal + Topic/Trend Mappings
```

---

## Processing Flow

### Step 1: Article Ingestion

```typescript
// Trigger: BullMQ job from RSS fetcher
// Input: Article record (status = 'pending')
// Action: Update status → 'processing', enqueue to ai-pipeline queue
```

### Step 2: Content Acquisition

```typescript
// For each article:
// 1. Fetch full page content via URL (for context)
// 2. Extract readable text (Readability.js)
// 3. Truncate to 4000 tokens max
// 4. Combine with title for AI input
```

### Step 3: AI Processing

Single API call to OpenAI with combined prompt:

```typescript
const response = await openai.chat.completions.create({
  model: "gpt-5",
  messages: [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: buildUserPrompt(article) },
  ],
  response_format: { type: "json_object" },
  temperature: 0.3,
  max_tokens: 1500,
});
```

### Step 4: Response Parsing

```typescript
const result = JSON.parse(response.choices[0].message.content);
// Validate structure
// Insert signal record
// Create topic/trend mappings
// Update article status → 'processed'
```

### Step 5: Post-Processing

```typescript
// 1. Match entities → topics (topic_signals)
// 2. Match entities → trends (trend_signals)
// 3. Update topic.signal_count
// 4. Update trend.signal_count
// 5. Invalidate feed caches
// 6. Log to ai_pipeline_logs
```

---

## Prompt Design

### System Prompt

```
You are TechPulse AI, an intelligence analyst for the tech industry.

Your task is to analyze news articles and produce structured intelligence data.

Rules:
- Be objective and factual
- Do not copy original text
- Focus on impact and significance
- Use the provided categories exactly
- Extract all mentioned entities
- Score conservatively (most articles are 30-60)

Output must be valid JSON matching the specified schema.
```

### User Prompt Template

```
Analyze the following article:

Title: {title}
Source: {source_name}
URL: {url}

Full text:
{article_content}

Produce a JSON object with:
1. category: one of [ai, ev, energy, climate_tech, robotics, semiconductors, space]
2. summary: 100-150 word objective summary
3. why_it_matters: object with "points" array of 3-5 bullet points
4. tags: array of 3-10 relevant tags
5. entities: object with companies, people, technologies, countries arrays
6. scores: object with importance (0-100), novelty (0-100), trend (0-100), recency (0-100)
```

### Response Schema

```json
{
  "category": "ai",
  "summary": "OpenAI announced GPT-5, a new language model...",
  "why_it_matters": {
    "points": [
      "Represents a significant leap in AI capability",
      "Could impact enterprise AI adoption timelines",
      "May accelerate competition from Anthropic and Google"
    ]
  },
  "tags": ["OpenAI", "GPT-5", "LLM", "AI Infrastructure"],
  "entities": {
    "companies": ["OpenAI"],
    "people": ["Sam Altman"],
    "technologies": ["GPT-5", "LLM"],
    "countries": ["US"]
  },
  "scores": {
    "importance": 92,
    "novelty": 95,
    "trend": 88,
    "recency": 98
  }
}
```

---

## Classification Rules

### Categories

| Category | Description | Examples |
|----------|-------------|----------|
| `ai` | Artificial Intelligence | LLM, ML, AI agents, computer vision |
| `ev` | Electric Vehicles | Tesla, BYD, batteries, charging |
| `energy` | Energy Transition | Solar, wind, nuclear, storage, grid |
| `climate_tech` | Climate Technology | Carbon capture, climate finance |
| `robotics` | Robotics & Automation | Industrial robots, humanoid robots |
| `semiconductors` | Semiconductors | Chips, TSMC, Nvidia, AMD |
| `space` | Commercial Space | Rockets, satellites, space tech |

### Classification Priority

1. Primary category based on main topic
2. If ambiguous, choose the most specific category
3. Cross-category topics: pick the dominant one
4. When in doubt, prefer `ai` (broadest)

---

## Summary Generation Rules

### Requirements

| Aspect | Rule |
|--------|------|
| Length | 100–150 words |
| Tone | Objective, factual |
| Perspective | Third person |
| Content | What happened + why it matters |
| Forbidden | Copying original text, opinions, speculation |

### Quality Checklist

- [ ] States the key fact
- [ ] Provides context
- [ ] Mentions involved parties
- [ ] Explains significance
- [ ] Under 150 words
- [ ] No copied phrases from source

---

## Why It Matters Rules

### Output Format

```json
{
  "points": [
    "Impact point 1",
    "Impact point 2",
    "Impact point 3"
  ]
}
```

### Rules

| Rule | Description |
|------|-------------|
| Count | 3–5 bullet points |
| Focus | Impact, not description |
| Perspective | Forward-looking |
| Specificity | Concrete, not vague |
| Length | 10–30 words per point |

### Good vs Bad Examples

**Good:**
- "Could reduce Tesla's battery costs by 15-20%"
- "Signals accelerating AI adoption in enterprise"
- "May trigger regulatory response in EU"

**Bad:**
- "This is important news"
- "The company announced something"
- "This could be significant"

---

## Entity Extraction Rules

### Entity Types

| Type | Examples | Matching |
|------|----------|----------|
| `companies` | Tesla, OpenAI, Nvidia | Exact company name |
| `people` | Elon Musk, Sam Altman | Full name, no nicknames |
| `technologies` | LLM, AI Agents, Battery | Canonical technology name |
| `countries` | US, China, EU | ISO-style codes |

### Entity → Topic Mapping

```typescript
// After extraction, match to topics table:
function mapEntitiesToTopics(entities: ExtractedEntities, tags: string[]) {
  const matches = [];

  // 1. Direct company match
  for (const company of entities.companies) {
    const topic = findTopicByName(company); // "Tesla" → topic "tesla"
    if (topic) matches.push({ topicId: topic.id, type: 'company' });
  }

  // 2. Technology → topic match
  for (const tech of entities.technologies) {
    const topic = findTopicByName(tech); // "Battery Tech" → topic "battery-tech"
    if (topic) matches.push({ topicId: topic.id, type: 'technology' });
  }

  // 3. Tag → topic match
  for (const tag of tags) {
    const topic = findTopicByTag(tag);
    if (topic && !matches.some(m => m.topicId === topic.id)) {
      matches.push({ topicId: topic.id, type: 'tag' });
    }
  }

  return matches;
}
```

### Entity → Trend Mapping

```typescript
function mapEntitiesToTrends(entities: ExtractedEntities, tags: string[]) {
  const matches = [];

  for (const tech of entities.technologies) {
    const trend = findTrendByKeyword(tech); // "AI Agents" → trend "ai-agents"
    if (trend) matches.push({ trendId: trend.id });
  }

  // Trend detection: if 3+ signals in 7 days match a trend, boost momentum
  return matches;
}
```

---

## Scoring System

### Dimensions

| Dimension | Weight | Range | Description |
|-----------|--------|-------|-------------|
| Importance | 40% | 0–100 | Industry impact, market significance |
| Novelty | 20% | 0–100 | Information uniqueness |
| Trend | 20% | 0–100 | Alignment with current trends |
| Recency | 20% | 0–100 | Publication freshness |

### Overall Score Formula

```
overall_score = importance × 0.4 + novelty × 0.2 + trend × 0.2 + recency × 0.2
```

### Scoring Rubrics

**Importance (0–100):**

| Score | Criteria |
|-------|----------|
| 90–100 | Major industry event, affects multiple companies |
| 70–89 | Significant announcement, clear market impact |
| 50–69 | Notable news, moderate impact |
| 30–49 | Routine update, limited impact |
| 0–29 | Minor news, minimal impact |

**Novelty (0–100):**

| Score | Criteria |
|-------|----------|
| 90–100 | First report, breaking news |
| 70–89 | New information, not widely covered |
| 50–69 | New angle on known topic |
| 30–49 | Follow-up coverage |
| 0–29 | Repetitive, already widely known |

**Trend (0–100):**

| Score | Criteria |
|-------|----------|
| 90–100 | Directly about top trending topic |
| 70–89 | Related to current hot trend |
| 50–69 | Tangentially related to trends |
| 30–49 | Stable topic, not trending |
| 0–29 | Unrelated to current trends |

**Recency (0–100):**

| Hours Since Publish | Score |
|--------------------|-------|
| 0–24 | 100 |
| 24–72 | 100 → 70 (linear decay) |
| 72–168 | 70 → 40 (linear decay) |
| 168–336 | 40 → 20 (linear decay) |
| 336+ | 10 |

---

## Model Configuration

### Primary: GPT-5

```typescript
const config = {
  model: "gpt-5",
  temperature: 0.3,
  max_tokens: 1500,
  response_format: { type: "json_object" },
};
```

### Fallback: GPT-5-mini

```typescript
// Trigger fallback when:
// - GPT-5 returns 429 (rate limited)
// - GPT-5 returns 500 (server error)
// - GPT-5 response is invalid JSON
// - GPT-5 timeout (>30 seconds)

const fallbackConfig = {
  model: "gpt-5-mini",
  temperature: 0.3,
  max_tokens: 1500,
  response_format: { type: "json_object" },
};
```

### Error Handling

| Error | Action |
|-------|--------|
| 429 Rate Limit | Wait 60s, retry → fallback to mini |
| 500 Server Error | Retry 3x → fallback to mini |
| Invalid JSON | Retry 2x → fallback to mini |
| Timeout | Retry 2x → fallback to mini |
| All fails | Mark article as `failed`, log error |

---

## Processing Performance

| Metric | Target |
|--------|--------|
| Processing rate | 50+ articles/minute |
| Average latency | 3–5 seconds/article |
| Token usage | ~800 input + ~400 output per article |
| Daily cost (1000 articles) | ~$5–10 |
| Success rate | >95% |

---

## Quality Assurance

### Validation Rules

```typescript
function validateAIResponse(response: unknown): response is AISignal {
  return (
    typeof response === "object" &&
    response !== null &&
    "category" in response &&
    VALID_CATEGORIES.includes(response.category) &&
    "summary" in response &&
    typeof response.summary === "string" &&
    response.summary.length > 50 &&
    response.summary.length < 600 &&
    "why_it_matters" in response &&
    Array.isArray(response.why_it_matters.points) &&
    response.why_it_matters.points.length >= 3 &&
    response.why_it_matters.points.length <= 5 &&
    "tags" in response &&
    Array.isArray(response.tags) &&
    response.tags.length >= 3 &&
    response.tags.length <= 10 &&
    "scores" in response &&
    typeof response.scores.importance === "number" &&
    response.scores.importance >= 0 &&
    response.scores.importance <= 100
  );
}
```

### Manual Review Triggers

- Importance score > 90 → auto-flag for review
- Category unclear → flag for review
- Summary quality < threshold → regenerate

---

## Cron Jobs

| Job | Schedule | Description |
|-----|----------|-------------|
| `ai-pipeline` | Event-driven | Process pending articles |
| `recalculate-scores` | Every 30 min | Update recency scores |
| `detect-trends` | Hourly | Update trend momentum scores |
| `quality-audit` | Daily | Review high-importance signals |
