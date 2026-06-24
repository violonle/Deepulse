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

  // 表单状态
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
      setError("加载数据失败");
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
        throw new Error(data.error || "保存失败");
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
        throw new Error(data.error || "保存失败");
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
    if (!confirm("确定删除这个 AI 供应商吗？")) return;

    try {
      await fetch(`/api/admin/ai-providers?id=${id}`, { method: "DELETE" });
      fetchData();
    } catch {
      setError("删除失败");
    }
  };

  const handleDeleteModel = async (id: string) => {
    if (!confirm("确定删除这个模型吗？")) return;

    try {
      await fetch(`/api/admin/ai-models?id=${id}`, { method: "DELETE" });
      fetchData();
    } catch {
      setError("删除失败");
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
        <div className="text-[var(--muted)]">加载中...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">AI 供应商</h1>
          <p className="mt-1 text-[var(--muted)]">配置 AI 模型供应商。</p>
        </div>
        <button
          onClick={() => {
            setEditingProvider(null);
            resetForm();
            setShowModal(true);
          }}
          className="rounded-lg bg-[var(--accent)] px-4 py-2 text-white hover:opacity-90"
        >
          添加供应商
        </button>
      </div>

      {error && <div className="mb-4 rounded-lg bg-red-50 p-3 text-red-600">{error}</div>}

      <div className="space-y-4">
        {providers.length === 0 ? (
          <div className="py-12 text-center text-[var(--muted)]">
            暂无供应商配置。请添加一个供应商开始使用。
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
                      默认
                    </span>
                  )}
                  <span
                    className={`rounded px-2 py-0.5 text-xs ${
                      provider.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}
                  >
                    {provider.isActive ? "启用" : "停用"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openAddModel(provider.id)}
                    className="px-3 py-1 text-sm text-[var(--accent)] hover:underline"
                  >
                    添加模型
                  </button>
                  <button
                    onClick={() => handleEdit(provider)}
                    className="px-3 py-1 text-sm text-[var(--accent)] hover:underline"
                  >
                    编辑
                  </button>
                  <button
                    onClick={() => handleDelete(provider.id)}
                    className="px-3 py-1 text-sm text-red-600 hover:underline"
                  >
                    删除
                  </button>
                </div>
              </div>

              <div className="mt-3 text-sm text-[var(--muted)]">
                默认模型：{provider.defaultModel}
                {provider.apiBaseUrl && ` | Base URL：${provider.apiBaseUrl}`}
              </div>

              {/* Models List */}
              {models[provider.id]?.length > 0 && (
                <div className="mt-4 space-y-2 border-l-2 border-[var(--border)] pl-4">
                  {models[provider.id].map((model) => (
                    <div key={model.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span>{model.name}</span>
                        <span className="text-[var(--muted)]">({model.modelId})</span>
                        {model.isDefault && <span className="text-xs text-green-600">默认</span>}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditModel(model, provider.id)}
                          className="text-[var(--accent)] hover:underline"
                        >
                          编辑
                        </button>
                        <button
                          onClick={() => handleDeleteModel(model.id)}
                          className="text-red-600 hover:underline"
                        >
                          删除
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
              {editingProvider ? "编辑供应商" : "添加供应商"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">名称</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">类型</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                >
                  <option value="openai">OpenAI</option>
                  <option value="anthropic">Anthropic</option>
                  <option value="google">Google</option>
                  <option value="azure_openai">Azure OpenAI</option>
                  <option value="siliconflow">硅基流动 (SiliconFlow)</option>
                  <option value="deepseek">DeepSeek</option>
                  <option value="alibaba_wanxiang">阿里云百炼</option>
                  <option value="custom">自定义（Custom）</option>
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
                <label className="mb-1 block text-sm font-medium">API Base URL（可选）</label>
                <input
                  type="text"
                  value={formData.apiBaseUrl}
                  onChange={(e) => setFormData({ ...formData, apiBaseUrl: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                  placeholder="https://api.openai.com/v1"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">默认模型</label>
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
                  <span className="text-sm">设为默认</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  <span className="text-sm">启用</span>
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
                  取消
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[var(--accent)] px-4 py-2 text-white"
                >
                  保存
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
            <h2 className="mb-4 text-xl font-bold">{editingModel ? "编辑模型" : "添加模型"}</h2>
            <form onSubmit={handleModelSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">显示名称</label>
                <input
                  type="text"
                  value={modelFormData.name}
                  onChange={(e) => setModelFormData({ ...modelFormData, name: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">模型 ID</label>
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
                <label className="mb-1 block text-sm font-medium">上下文窗口</label>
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
                    输入价格（$/百万 tokens）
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
                    输出价格（$/百万 tokens）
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
                  <span className="text-sm">设为默认</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={modelFormData.isActive}
                    onChange={(e) =>
                      setModelFormData({ ...modelFormData, isActive: e.target.checked })
                    }
                  />
                  <span className="text-sm">启用</span>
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
                  取消
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[var(--accent)] px-4 py-2 text-white"
                >
                  保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
