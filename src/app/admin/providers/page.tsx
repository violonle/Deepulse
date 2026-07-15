"use client";

import { useState, useEffect } from "react";

interface AIProvider {
  id: string;
  name: string;
  type: string;
  apiKey: string | null;
  apiBaseUrl: string | null;
  defaultModel: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
}

interface AIModel {
  id: string;
  providerId: string;
  name: string;
  modelId: string;
  contextWindow: number;
  inputCostPer1M: number;
  outputCostPer1M: number;
  isDefault: boolean;
  isActive: boolean;
}

export default function ProvidersPage() {
  const [providers, setProviders] = useState<AIProvider[]>([]);
  const [models, setModels] = useState<Record<string, AIModel[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProvider, setEditingProvider] = useState<AIProvider | null>(null);
  const [showModelModal, setShowModelModal] = useState(false);
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);
  const [editingModel, setEditingModel] = useState<AIModel | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    type: "openai",
    apiKey: "",
    apiBaseUrl: "",
    defaultModel: "",
    isDefault: false,
    isActive: true,
  });

  const [modelFormData, setModelFormData] = useState({
    name: "",
    modelId: "",
    contextWindow: 128000,
    inputCostPer1M: 0,
    outputCostPer1M: 0,
    isDefault: false,
    isActive: true,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/ai-providers");
      const data = await res.json();
      setProviders(data.providers || []);
      setModels(data.models || {});
    } catch {
      setError("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("/api/admin/ai-providers", {
        method: editingProvider ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save provider");
      }

      setShowModal(false);
      setEditingProvider(null);
      resetForm();
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleModelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("/api/admin/ai-models", {
        method: editingModel ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...modelFormData,
          providerId: selectedProviderId,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save model");
      }

      setShowModelModal(false);
      setEditingModel(null);
      setSelectedProviderId(null);
      resetModelForm();
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleEdit = (provider: AIProvider) => {
    setEditingProvider(provider);
    setFormData({
      name: provider.name,
      type: provider.type,
      apiKey: provider.apiKey || "",
      apiBaseUrl: provider.apiBaseUrl || "",
      defaultModel: provider.defaultModel,
      isDefault: provider.isDefault,
      isActive: provider.isActive,
    });
    setShowModal(true);
  };

  const handleEditModel = (model: AIModel, providerId: string) => {
    setEditingModel(model);
    setSelectedProviderId(providerId);
    setModelFormData({
      name: model.name,
      modelId: model.modelId,
      contextWindow: model.contextWindow,
      inputCostPer1M: model.inputCostPer1M,
      outputCostPer1M: model.outputCostPer1M,
      isDefault: model.isDefault,
      isActive: model.isActive,
    });
    setShowModelModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this AI provider?")) return;

    try {
      await fetch(`/api/admin/ai-providers?id=${id}`, { method: "DELETE" });
      fetchData();
    } catch {
      setError("Failed to delete provider");
    }
  };

  const handleDeleteModel = async (id: string) => {
    if (!confirm("Delete this model?")) return;

    try {
      await fetch(`/api/admin/ai-models?id=${id}`, { method: "DELETE" });
      fetchData();
    } catch {
      setError("Failed to delete model");
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      type: "openai",
      apiKey: "",
      apiBaseUrl: "",
      defaultModel: "",
      isDefault: false,
      isActive: true,
    });
  };

  const resetModelForm = () => {
    setModelFormData({
      name: "",
      modelId: "",
      contextWindow: 128000,
      inputCostPer1M: 0,
      outputCostPer1M: 0,
      isDefault: false,
      isActive: true,
    });
  };

  const openAddModel = (providerId: string) => {
    setSelectedProviderId(providerId);
    setEditingModel(null);
    resetModelForm();
    setShowModelModal(true);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-[var(--muted)]">Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">AI Providers</h1>
          <p className="mt-1 text-[var(--muted)]">Configure AI model providers.</p>
        </div>
        <button
          onClick={() => {
            setEditingProvider(null);
            resetForm();
            setShowModal(true);
          }}
          className="rounded-lg bg-[var(--accent)] px-4 py-2 text-white hover:opacity-90"
        >
          Add provider
        </button>
      </div>

      {error && <div className="mb-4 rounded-lg bg-red-50 p-3 text-red-600">{error}</div>}

      <div className="space-y-4">
        {providers.length === 0 ? (
          <div className="py-12 text-center text-[var(--muted)]">
            No providers configured. Add a provider to get started.
          </div>
        ) : (
          providers.map((provider) => (
            <div
              key={provider.id}
              className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="font-medium">{provider.name}</div>
                  <span className="rounded bg-[var(--muted-soft)] px-2 py-0.5 text-xs">
                    {provider.type}
                  </span>
                  {provider.isDefault && (
                    <span className="rounded bg-green-100 px-2 py-0.5 text-xs text-green-700">
                      Default
                    </span>
                  )}
                  <span
                    className={`rounded px-2 py-0.5 text-xs ${
                      provider.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}
                  >
                    {provider.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openAddModel(provider.id)}
                    className="px-3 py-1 text-sm text-[var(--accent)] hover:underline"
                  >
                    Add model
                  </button>
                  <button
                    onClick={() => handleEdit(provider)}
                    className="px-3 py-1 text-sm text-[var(--accent)] hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(provider.id)}
                    className="px-3 py-1 text-sm text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-3 text-sm text-[var(--muted)]">
                Default model: {provider.defaultModel}
                {provider.apiBaseUrl && ` | Base URL: ${provider.apiBaseUrl}`}
              </div>

              {/* Models List */}
              {models[provider.id]?.length > 0 && (
                <div className="mt-4 space-y-2 border-l-2 border-[var(--border)] pl-4">
                  {models[provider.id].map((model) => (
                    <div key={model.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span>{model.name}</span>
                        <span className="text-[var(--muted)]">({model.modelId})</span>
                        {model.isDefault && <span className="text-xs text-green-600">Default</span>}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditModel(model, provider.id)}
                          className="text-[var(--accent)] hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteModel(model.id)}
                          className="text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Provider Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-[var(--card)] p-6">
            <h2 className="mb-4 text-xl font-bold">
              {editingProvider ? "Edit Provider" : "Add Provider"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                >
                  <option value="openai">OpenAI</option>
                  <option value="anthropic">Anthropic</option>
                  <option value="google">Google</option>
                  <option value="azure_openai">Azure OpenAI</option>
                  <option value="siliconflow">SiliconFlow</option>
                  <option value="deepseek">DeepSeek</option>
                  <option value="alibaba_wanxiang">Alibaba Cloud Model Studio</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">API Key</label>
                <input
                  type="password"
                  value={formData.apiKey}
                  onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                  placeholder="sk-..."
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">API Base URL (optional)</label>
                <input
                  type="text"
                  value={formData.apiBaseUrl}
                  onChange={(e) => setFormData({ ...formData, apiBaseUrl: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                  placeholder="https://api.openai.com/v1"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Default Model</label>
                <input
                  type="text"
                  value={formData.defaultModel}
                  onChange={(e) => setFormData({ ...formData, defaultModel: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                  placeholder="gpt-4o-mini"
                  required
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.isDefault}
                    onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                  />
                  <span className="text-sm">Set as default</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  <span className="text-sm">Active</span>
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingProvider(null);
                  }}
                  className="px-4 py-2 text-[var(--muted)] hover:text-[var(--foreground)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[var(--accent)] px-4 py-2 text-white"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Model Modal */}
      {showModelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-[var(--card)] p-6">
            <h2 className="mb-4 text-xl font-bold">{editingModel ? "Edit Model" : "Add Model"}</h2>
            <form onSubmit={handleModelSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Display Name</label>
                <input
                  type="text"
                  value={modelFormData.name}
                  onChange={(e) => setModelFormData({ ...modelFormData, name: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Model ID</label>
                <input
                  type="text"
                  value={modelFormData.modelId}
                  onChange={(e) => setModelFormData({ ...modelFormData, modelId: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                  placeholder="gpt-4o-mini"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Context Window</label>
                <input
                  type="number"
                  value={modelFormData.contextWindow}
                  onChange={(e) =>
                    setModelFormData({
                      ...modelFormData,
                      contextWindow: parseInt(e.target.value),
                    })
                  }
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Input price ($/1M tokens)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={modelFormData.inputCostPer1M}
                    onChange={(e) =>
                      setModelFormData({
                        ...modelFormData,
                        inputCostPer1M: parseFloat(e.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Output price ($/1M tokens)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={modelFormData.outputCostPer1M}
                    onChange={(e) =>
                      setModelFormData({
                        ...modelFormData,
                        outputCostPer1M: parseFloat(e.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                  />
                </div>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={modelFormData.isDefault}
                    onChange={(e) =>
                      setModelFormData({ ...modelFormData, isDefault: e.target.checked })
                    }
                  />
                  <span className="text-sm">Set as default</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={modelFormData.isActive}
                    onChange={(e) =>
                      setModelFormData({ ...modelFormData, isActive: e.target.checked })
                    }
                  />
                  <span className="text-sm">Active</span>
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModelModal(false);
                    setEditingModel(null);
                  }}
                  className="px-4 py-2 text-[var(--muted)] hover:text-[var(--foreground)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[var(--accent)] px-4 py-2 text-white"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
