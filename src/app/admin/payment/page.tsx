"use client";

import { useState, useEffect } from "react";

interface PaymentConfig {
  provider: string;
  isActive: boolean;
  paddleClientToken?: string;
  hasWebhookSecret?: boolean;
}

interface Price {
  id: string;
  plan: string;
  interval: string;
  providerPriceId: string;
  amount: number;
  currency: string;
  isActive: boolean;
}

export default function PaymentConfigPage() {
  const [config, setConfig] = useState<PaymentConfig | null>(null);
  const [prices, setPrices] = useState<Price[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [editingPrice, setEditingPrice] = useState<Price | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    paddleApiKey: "",
    paddleClientToken: "",
    paddleWebhookSecret: "",
    isActive: true,
  });

  const [priceFormData, setPriceFormData] = useState({
    plan: "premium",
    interval: "month",
    providerPriceId: "",
    amount: 0,
    currency: "USD",
    isActive: true,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [configRes, pricesRes] = await Promise.all([
        fetch("/api/admin/payment-config"),
        fetch("/api/admin/payment-config", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "getPrices" }),
        }),
      ]);

      const configData = await configRes.json();
      const pricesData = await pricesRes.json();

      setConfig(configData);
      setPrices(pricesData || []);
    } catch {
      setError("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("/api/admin/payment-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "paddle",
          isActive: formData.isActive,
          paddleApiKey: formData.paddleApiKey || undefined,
          paddleClientToken: formData.paddleClientToken || undefined,
          paddleWebhookSecret: formData.paddleWebhookSecret || undefined,
        }),
      });

      if (!res.ok) throw new Error("Failed to save configuration");

      setFormData({
        ...formData,
        paddleApiKey: "",
        paddleClientToken: "",
        paddleWebhookSecret: "",
      });
      fetchData();
      alert("Configuration saved");
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handlePriceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const action = editingPrice ? "updatePrice" : "createPrice";
      const res = await fetch("/api/admin/payment-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          ...(editingPrice ? { id: editingPrice.id } : {}),
          ...priceFormData,
          amount: Math.round(priceFormData.amount * 100), // Convert to cents
        }),
      });

      if (!res.ok) throw new Error("Failed to save price");

      setShowPriceModal(false);
      setEditingPrice(null);
      resetPriceForm();
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeletePrice = async (id: string) => {
    if (!confirm("Delete this price?")) return;

    try {
      await fetch("/api/admin/payment-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "deletePrice", id }),
      });
      fetchData();
    } catch {
      setError("Failed to delete price");
    }
  };

  const resetPriceForm = () => {
    setPriceFormData({
      plan: "premium",
      interval: "month",
      providerPriceId: "",
      amount: 0,
      currency: "USD",
      isActive: true,
    });
  };

  const planNames: Record<string, string> = {
    free: "Free",
    premium: "Premium ($29/month or $299/year)",
    pro: "Premium (legacy)",
    intelligence: "Premium (legacy)",
  };

  const intervalNames: Record<string, string> = {
    month: "Monthly",
    year: "Yearly",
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
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Payment Configuration</h1>
        <p className="mt-1 text-[var(--muted)]">Configure the Paddle payment provider.</p>
      </div>

      {error && <div className="mb-4 rounded-lg bg-red-50 p-3 text-red-600">{error}</div>}

      {/* Paddle Configuration */}
      <div className="mb-6 rounded-lg border border-[var(--border)] bg-[var(--card)] p-6">
        <h2 className="mb-4 text-lg font-semibold">Paddle Settings</h2>
        <form onSubmit={handleSaveConfig} className="space-y-4">
          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              />
              <span className="font-medium">Enable Paddle</span>
            </label>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Paddle API Key</label>
            <input
              type="password"
              value={formData.paddleApiKey}
              onChange={(e) => setFormData({ ...formData, paddleApiKey: e.target.value })}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
              placeholder={config?.hasWebhookSecret ? "****** (configured)" : "paddle_..."}
            />
            <p className="mt-1 text-xs text-[var(--muted)]">
              Test and production keys are supported
            </p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Paddle Client Token</label>
            <input
              type="text"
              value={formData.paddleClientToken}
              onChange={(e) => setFormData({ ...formData, paddleClientToken: e.target.value })}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
              placeholder="From the Paddle dashboard"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Webhook Secret</label>
            <input
              type="password"
              value={formData.paddleWebhookSecret}
              onChange={(e) => setFormData({ ...formData, paddleWebhookSecret: e.target.value })}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
              placeholder="From Paddle Webhooks"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-white hover:opacity-90"
          >
            Save configuration
          </button>
        </form>
      </div>

      {/* Prices */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Price Plans</h2>
          <button
            onClick={() => {
              setEditingPrice(null);
              resetPriceForm();
              setShowPriceModal(true);
            }}
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-white hover:opacity-90"
          >
            Add price
          </button>
        </div>

        <div className="space-y-2">
          {prices.length === 0 ? (
            <div className="py-8 text-center text-[var(--muted)]">
              No prices configured. Create a price in the Paddle dashboard, then add it here.
            </div>
          ) : (
            prices.map((price) => (
              <div
                key={price.id}
                className="flex items-center justify-between rounded-lg bg-[var(--muted-soft)] p-3"
              >
                <div>
                  <div className="font-medium">{planNames[price.plan] || price.plan}</div>
                  <div className="text-sm text-[var(--muted)]">
                    {intervalNames[price.interval] || price.interval} |{" "}
                    {(price.amount / 100).toFixed(2)} {price.currency} | ID: {price.providerPriceId}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded px-2 py-1 text-xs ${
                      price.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}
                  >
                    {price.isActive ? "Active" : "Inactive"}
                  </span>
                  <button
                    onClick={() => {
                      setEditingPrice(price);
                      setPriceFormData({
                        plan: price.plan,
                        interval: price.interval,
                        providerPriceId: price.providerPriceId,
                        amount: price.amount / 100,
                        currency: price.currency,
                        isActive: price.isActive,
                      });
                      setShowPriceModal(true);
                    }}
                    className="text-sm text-[var(--accent)] hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeletePrice(price.id)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Price Modal */}
      {showPriceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-[var(--card)] p-6">
            <h2 className="mb-4 text-xl font-bold">{editingPrice ? "Edit Price" : "Add Price"}</h2>
            <form onSubmit={handlePriceSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Plan</label>
                <select
                  value={priceFormData.plan}
                  onChange={(e) => setPriceFormData({ ...priceFormData, plan: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                >
                  <option value="premium">Premium</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Billing Cycle</label>
                <select
                  value={priceFormData.interval}
                  onChange={(e) => setPriceFormData({ ...priceFormData, interval: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                >
                  <option value="month">Monthly</option>
                  <option value="year">Yearly</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Paddle Price ID</label>
                <input
                  type="text"
                  value={priceFormData.providerPriceId}
                  onChange={(e) =>
                    setPriceFormData({ ...priceFormData, providerPriceId: e.target.value })
                  }
                  className="pri/xxx"
                  placeholder="pri_xxx"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Amount (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  value={priceFormData.amount}
                  onChange={(e) =>
                    setPriceFormData({ ...priceFormData, amount: parseFloat(e.target.value) })
                  }
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Currency</label>
                <input
                  type="text"
                  value={priceFormData.currency}
                  onChange={(e) => setPriceFormData({ ...priceFormData, currency: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] px-3 py-2"
                  placeholder="USD"
                />
              </div>
              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={priceFormData.isActive}
                    onChange={(e) =>
                      setPriceFormData({ ...priceFormData, isActive: e.target.checked })
                    }
                  />
                  <span className="text-sm">Active</span>
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowPriceModal(false);
                    setEditingPrice(null);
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
