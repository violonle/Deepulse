"use client";

import { useEffect, useState } from "react";
import { Check, Plus, Save, Search, Trash2, X } from "lucide-react";
import type { DailyDigestContent, DailyDigestItem } from "@/lib/daily-digest";

type Digest = { id: string; date: string; title: string; content: DailyDigestContent };
type Article = {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: { name: string };
};

const EMPTY_CONTENT: DailyDigestContent = { overview: "", sections: [], highlights: [] };
const LEGACY_SECTION_LABELS: Record<string, string> = {
  人工智能: "Artificial Intelligence",
  电动出行: "Electric Mobility",
  能源系统: "Energy Systems",
  气候科技: "Climate Tech",
  机器人: "Robotics",
  半导体: "Semiconductors",
  航天科技: "Space Systems",
};

function normalizeContent(value: unknown): DailyDigestContent {
  if (typeof value === "string") {
    try {
      return normalizeContent(JSON.parse(value));
    } catch {
      return EMPTY_CONTENT;
    }
  }
  if (!value || typeof value !== "object") return EMPTY_CONTENT;
  const data = value as Partial<DailyDigestContent>;
  return {
    overview: typeof data.overview === "string" ? data.overview : "",
    sections: Array.isArray(data.sections)
      ? data.sections.map((section) => ({
          ...section,
          title: LEGACY_SECTION_LABELS[section.title] || section.title,
        }))
      : [],
    highlights: Array.isArray(data.highlights) ? data.highlights : [],
  };
}

export default function AdminDailyPage() {
  const [digests, setDigests] = useState<Digest[]>([]);
  const [active, setActive] = useState<Digest | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [newSection, setNewSection] = useState("");
  const [articleSearch, setArticleSearch] = useState("");
  const [articles, setArticles] = useState<Article[]>([]);

  async function load() {
    setLoading(true);
    const response = await fetch("/api/admin/daily");
    const data = await response.json();
    const next = (data.digests || []).map((digest: Digest) => ({
      ...digest,
      title: digest.title.includes("日报")
        ? `Deepulse Daily Brief - ${digest.date.slice(0, 10)}`
        : digest.title,
      content: normalizeContent(digest.content),
    }));
    setDigests(next);
    setActive((current) => next.find((item: Digest) => item.id === current?.id) || next[0] || null);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function generate() {
    setMessage("");
    const response = await fetch("/api/admin/daily/generate", { method: "POST" });
    const data = await response.json();
    setMessage(
      response.ok
        ? data.created
          ? "Daily brief generated."
          : "Today's brief already exists."
        : data.error || "Generation failed."
    );
    await load();
  }

  async function save() {
    if (!active) return;
    setSaving(true);
    const response = await fetch("/api/admin/daily/edit", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: active.id, title: active.title, content: active.content }),
    });
    setMessage(response.ok ? "Daily brief saved." : "Save failed.");
    setSaving(false);
    if (response.ok) await load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this daily brief?")) return;
    const response = await fetch(`/api/admin/daily/${id}`, { method: "DELETE" });
    if (response.ok) {
      setDigests((current) => current.filter((digest) => digest.id !== id));
      setActive((current) => (current?.id === id ? null : current));
    }
  }

  function updateContent(updater: (content: DailyDigestContent) => DailyDigestContent) {
    setActive((current) => (current ? { ...current, content: updater(current.content) } : current));
  }

  function addSection() {
    const title = newSection.trim();
    if (!title) return;
    updateContent((content) => ({
      ...content,
      sections: [...content.sections, { title, items: [] }],
    }));
    setNewSection("");
  }

  async function searchArticles() {
    const response = await fetch(
      `/api/admin/daily/articles?search=${encodeURIComponent(articleSearch)}`
    );
    const data = await response.json();
    setArticles(data.articles || []);
  }

  function addArticle(sectionIndex: number, article: Article) {
    const item: DailyDigestItem = {
      title: article.title,
      summary: article.summary,
      source: article.source.name,
      url: article.url,
    };
    updateContent((content) => ({
      ...content,
      sections: content.sections.map((section, index) =>
        index === sectionIndex && !section.items.some((existing) => existing.url === item.url)
          ? { ...section, items: [...section.items, item] }
          : section
      ),
    }));
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Daily Briefs</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Generate, curate, and publish the daily signal digest.
          </p>
        </div>
        <button
          type="button"
          onClick={generate}
          className="inline-flex items-center gap-2 bg-[var(--foreground)] px-4 py-2 text-sm text-[var(--background)]"
        >
          <Plus className="h-4 w-4" /> Generate today
        </button>
      </header>
      {message ? <p className="text-sm text-[var(--muted)]">{message}</p> : null}
      <div className="grid gap-6 xl:grid-cols-[260px_1fr]">
        <aside className="border border-[var(--border)] bg-[var(--card)]">
          <div className="border-b border-[var(--border)] px-4 py-3 text-xs font-semibold tracking-[0.12em] text-[var(--muted)] uppercase">
            Archive
          </div>
          {loading ? <div className="p-6 text-sm text-[var(--muted)]">Loading...</div> : null}
          {!loading && digests.length === 0 ? (
            <div className="p-6 text-sm text-[var(--muted)]">No briefs yet.</div>
          ) : null}
          <div className="divide-y divide-[var(--border)]">
            {digests.map((digest) => (
              <div
                key={digest.id}
                className={`flex items-center gap-2 px-4 py-3 ${active?.id === digest.id ? "bg-[var(--muted-soft)]" : ""}`}
              >
                <button
                  type="button"
                  onClick={() => setActive(digest)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="text-sm font-medium">{digest.date.slice(0, 10)}</div>
                  <div className="truncate text-xs text-[var(--muted)]">{digest.title}</div>
                </button>
                <button
                  type="button"
                  title="Delete brief"
                  aria-label={`Delete ${digest.title}`}
                  onClick={() => remove(digest.id)}
                  className="text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </aside>

        {active ? (
          <section className="space-y-5 border border-[var(--border)] bg-[var(--card)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
              <input
                value={active.title}
                onChange={(event) => setActive({ ...active, title: event.target.value })}
                className="min-w-[280px] flex-1 border border-[var(--border)] bg-transparent px-3 py-2 text-lg font-semibold"
              />
              <button
                type="button"
                onClick={save}
                disabled={saving}
                className="inline-flex items-center gap-2 bg-[var(--foreground)] px-4 py-2 text-sm text-[var(--background)] disabled:opacity-50"
              >
                <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save brief"}
              </button>
            </div>
            <label className="block text-sm font-medium">
              Overview
              <textarea
                value={active.content.overview}
                onChange={(event) =>
                  updateContent((content) => ({ ...content, overview: event.target.value }))
                }
                rows={3}
                className="mt-2 w-full border border-[var(--border)] bg-transparent p-3 text-sm leading-6"
              />
            </label>
            <section>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold tracking-[0.12em] uppercase">Sections</h2>
                <div className="flex gap-2">
                  <input
                    value={newSection}
                    onChange={(event) => setNewSection(event.target.value)}
                    placeholder="New section"
                    className="h-8 border border-[var(--border)] bg-transparent px-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addSection}
                    className="h-8 border border-[var(--border)] px-3 text-xs"
                  >
                    Add
                  </button>
                </div>
              </div>
              <div className="mt-3 space-y-5">
                {active.content.sections.map((section, sectionIndex) => (
                  <div
                    key={`${section.title}-${sectionIndex}`}
                    className="border-t border-[var(--border)] pt-4"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        value={section.title}
                        onChange={(event) =>
                          updateContent((content) => ({
                            ...content,
                            sections: content.sections.map((item, index) =>
                              index === sectionIndex ? { ...item, title: event.target.value } : item
                            ),
                          }))
                        }
                        className="flex-1 border border-[var(--border)] bg-transparent px-2 py-1 text-sm font-medium"
                      />
                      <button
                        type="button"
                        title="Remove section"
                        aria-label={`Remove ${section.title}`}
                        onClick={() =>
                          updateContent((content) => ({
                            ...content,
                            sections: content.sections.filter((_, index) => index !== sectionIndex),
                          }))
                        }
                        className="text-red-500"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 divide-y divide-[var(--border)] border-y border-[var(--border)]">
                      {section.items.map((item, itemIndex) => (
                        <div
                          key={`${item.url}-${itemIndex}`}
                          className="flex items-start gap-3 py-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-sm">{item.title}</div>
                            <div className="mt-1 text-xs text-[var(--muted)]">{item.source}</div>
                          </div>
                          <button
                            type="button"
                            title="Remove article"
                            aria-label={`Remove ${item.title}`}
                            onClick={() =>
                              updateContent((content) => ({
                                ...content,
                                sections: content.sections.map((current, index) =>
                                  index === sectionIndex
                                    ? {
                                        ...current,
                                        items: current.items.filter(
                                          (_, index) => index !== itemIndex
                                        ),
                                      }
                                    : current
                                ),
                              }))
                            }
                            className="text-red-500"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    {articles.length > 0 ? (
                      <div className="mt-2 space-y-1">
                        {articles.slice(0, 5).map((article) => (
                          <button
                            type="button"
                            key={article.id}
                            onClick={() => addArticle(sectionIndex, article)}
                            className="flex w-full items-center gap-2 border border-transparent px-2 py-1.5 text-left text-xs hover:border-[var(--border)]"
                          >
                            <Check className="h-3 w-3 text-[var(--accent)]" />{" "}
                            <span className="truncate">{article.title}</span>
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
            <section className="border-t border-[var(--border)] pt-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold tracking-[0.12em] uppercase">
                  Article search
                </h2>
                <div className="flex gap-2">
                  <input
                    value={articleSearch}
                    onChange={(event) => setArticleSearch(event.target.value)}
                    placeholder="Search published signals"
                    className="h-8 border border-[var(--border)] bg-transparent px-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={searchArticles}
                    title="Search articles"
                    aria-label="Search articles"
                    className="flex h-8 w-8 items-center justify-center border border-[var(--border)]"
                  >
                    <Search className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-2 text-xs text-[var(--muted)]">
                Search results appear below each section. Click a result to add it to that section.
              </p>
            </section>
            <section className="border-t border-[var(--border)] pt-5">
              <h2 className="text-sm font-semibold tracking-[0.12em] uppercase">Highlights</h2>
              <div className="mt-3 space-y-2">
                {active.content.highlights.map((highlight, index) => (
                  <div key={`${highlight}-${index}`} className="flex gap-2">
                    <input
                      value={highlight}
                      onChange={(event) =>
                        updateContent((content) => ({
                          ...content,
                          highlights: content.highlights.map((item, itemIndex) =>
                            itemIndex === index ? event.target.value : item
                          ),
                        }))
                      }
                      className="flex-1 border border-[var(--border)] bg-transparent px-2 py-1.5 text-sm"
                    />
                    <button
                      type="button"
                      title="Remove highlight"
                      aria-label="Remove highlight"
                      onClick={() =>
                        updateContent((content) => ({
                          ...content,
                          highlights: content.highlights.filter(
                            (_, itemIndex) => itemIndex !== index
                          ),
                        }))
                      }
                      className="text-red-500"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  updateContent((content) => ({
                    ...content,
                    highlights: [...content.highlights, ""],
                  }))
                }
                className="mt-3 border border-[var(--border)] px-3 py-1.5 text-xs"
              >
                Add highlight
              </button>
            </section>
          </section>
        ) : (
          <div className="flex min-h-[360px] items-center justify-center border border-dashed border-[var(--border)] text-sm text-[var(--muted)]">
            Select a daily brief to edit.
          </div>
        )}
      </div>
    </div>
  );
}
