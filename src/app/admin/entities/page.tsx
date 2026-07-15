"use client";

import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

type EntityRow = {
  id: string;
  name: string;
  type: string;
  createdAt: string;
  _count: { mentions: number; outgoingRelations: number; incomingRelations: number };
};

export default function AdminEntitiesPage() {
  const [entities, setEntities] = useState<EntityRow[]>([]);
  const [type, setType] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ type });
    if (search.trim()) params.set("search", search.trim());
    const response = await fetch(`/api/admin/entities?${params}`);
    const data = await response.json();
    setEntities(data.entities || []);
    setLoading(false);
  }, [search, type]);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(id: string) {
    if (!confirm("Delete this entity and its relationships?")) return;
    const response = await fetch(`/api/admin/entities/${id}`, { method: "DELETE" });
    if (response.ok) setEntities((current) => current.filter((entity) => entity.id !== id));
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Entities</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Review the entity index feeding News Graph.
        </p>
      </header>
      <div className="flex flex-wrap gap-3 border border-[var(--border)] bg-[var(--card)] p-4">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            load();
          }}
          className="flex min-w-[260px] flex-1 gap-2"
        >
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search entities"
            className="h-9 min-w-0 flex-1 border border-[var(--border)] bg-transparent px-3 text-sm"
          />
          <button className="h-9 bg-[var(--foreground)] px-4 text-sm text-[var(--background)]">
            Search
          </button>
        </form>
        <select
          value={type}
          onChange={(event) => setType(event.target.value)}
          className="h-9 border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
        >
          <option value="all">All types</option>
          <option value="company">Company</option>
          <option value="product">Product</option>
          <option value="technology">Technology</option>
          <option value="person">Person</option>
          <option value="event">Event</option>
        </select>
      </div>
      <div className="border border-[var(--border)] bg-[var(--card)]">
        {loading ? (
          <div className="p-12 text-center text-sm text-[var(--muted)]">Loading entities...</div>
        ) : entities.length === 0 ? (
          <div className="p-12 text-center text-sm text-[var(--muted)]">No entities found.</div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {entities.map((entity) => (
              <div
                key={entity.id}
                className="grid gap-3 px-5 py-4 lg:grid-cols-[1fr_140px_170px_40px] lg:items-center"
              >
                <div>
                  <div className="font-medium">{entity.name}</div>
                  <div className="mt-1 text-xs text-[var(--muted)]">{entity.type}</div>
                </div>
                <div className="text-sm text-[var(--muted)]">{entity._count.mentions} mentions</div>
                <div className="text-sm text-[var(--muted)]">
                  {entity._count.outgoingRelations + entity._count.incomingRelations} relationships
                </div>
                <button
                  type="button"
                  title="Delete entity"
                  aria-label={`Delete ${entity.name}`}
                  onClick={() => remove(entity.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
