"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Coupon {
  _id: string;
  code: string;
  description: string;
  discountType: "Percentage" | "Fixed";
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
  usageLimit: number;
  usageCount: number;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
}

const emptyForm = {
  code: "",
  description: "",
  discountType: "Percentage",
  discountValue: "",
  minOrderAmount: "0",
  maxDiscount: "",
  usageLimit: "100",
  startsAt: "",
  expiresAt: "",
  isActive: true,
};

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [form, setForm] = useState<any>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const getToken = async () => {
    const result = await authClient.token();
    return result?.data?.token;
  };

  const fetchCoupons = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      const params = new URLSearchParams({
        search,
        status,
      });

      const response = await fetch(
        `${API_URL}/api/admin/coupons?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load coupons");
      }

      setCoupons(result.coupons || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    const timer = setTimeout(fetchCoupons, 300);
    return () => clearTimeout(timer);
  }, [fetchCoupons]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (coupon: Coupon) => {
    setEditingId(coupon._id);

    setForm({
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: String(coupon.discountValue),
      minOrderAmount: String(coupon.minOrderAmount),
      maxDiscount: coupon.maxDiscount
        ? String(coupon.maxDiscount)
        : "",
      usageLimit: String(coupon.usageLimit),
      startsAt: new Date(coupon.startsAt).toISOString().slice(0, 16),
      expiresAt: new Date(coupon.expiresAt).toISOString().slice(0, 16),
      isActive: coupon.isActive,
    });

    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const token = await getToken();

      const url = editingId
        ? `${API_URL}/api/admin/coupons/${editingId}`
        : `${API_URL}/api/admin/coupons`;

      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          code: form.code.toUpperCase(),
          discountValue: Number(form.discountValue),
          minOrderAmount: Number(form.minOrderAmount),
          maxDiscount: form.maxDiscount
            ? Number(form.maxDiscount)
            : undefined,
          usageLimit: Number(form.usageLimit),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save coupon");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      await fetchCoupons();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this coupon permanently?")) return;

    try {
      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/admin/coupons/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete coupon");
      }

      await fetchCoupons();
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Something went wrong",
      );
    }
  };

  const formatDiscount = (coupon: Coupon) => {
    return coupon.discountType === "Percentage"
      ? `${coupon.discountValue}%`
      : `$${coupon.discountValue}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Coupon Management</h1>
          <p className="mt-1 text-sm text-gray-500">
            Create and manage marketplace discount coupons.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
        >
          + Create Coupon
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-xl border bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-semibold">
            {editingId ? "Edit Coupon" : "Create New Coupon"}
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm">
              Coupon Code
              <input
                required
                maxLength={30}
                value={form.code}
                onChange={(e) =>
                  setForm({ ...form, code: e.target.value.toUpperCase() })
                }
                placeholder="WELCOME20"
                className="w-full rounded-lg border px-3 py-2"
              />
            </label>

            <label className="space-y-1 text-sm">
              Description
              <input
                required
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Welcome discount"
                className="w-full rounded-lg border px-3 py-2"
              />
            </label>

            <label className="space-y-1 text-sm">
              Discount Type
              <select
                value={form.discountType}
                onChange={(e) =>
                  setForm({ ...form, discountType: e.target.value })
                }
                className="w-full rounded-lg border px-3 py-2"
              >
                <option value="Percentage">Percentage (%)</option>
                <option value="Fixed">Fixed Amount ($)</option>
              </select>
            </label>

            <label className="space-y-1 text-sm">
              Discount Value
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={form.discountValue}
                onChange={(e) =>
                  setForm({ ...form, discountValue: e.target.value })
                }
                className="w-full rounded-lg border px-3 py-2"
              />
            </label>

            <label className="space-y-1 text-sm">
              Minimum Order Amount ($)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.minOrderAmount}
                onChange={(e) =>
                  setForm({ ...form, minOrderAmount: e.target.value })
                }
                className="w-full rounded-lg border px-3 py-2"
              />
            </label>

            <label className="space-y-1 text-sm">
              Maximum Discount ($)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.maxDiscount}
                onChange={(e) =>
                  setForm({ ...form, maxDiscount: e.target.value })
                }
                placeholder="Optional"
                className="w-full rounded-lg border px-3 py-2"
              />
            </label>

            <label className="space-y-1 text-sm">
              Usage Limit (0 = unlimited)
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.usageLimit}
                onChange={(e) =>
                  setForm({ ...form, usageLimit: e.target.value })
                }
                className="w-full rounded-lg border px-3 py-2"
              />
            </label>

            <label className="space-y-1 text-sm">
              Start Date
              <input
                required
                type="datetime-local"
                value={form.startsAt}
                onChange={(e) =>
                  setForm({ ...form, startsAt: e.target.value })
                }
                className="w-full rounded-lg border px-3 py-2"
              />
            </label>

            <label className="space-y-1 text-sm">
              Expiry Date
              <input
                required
                type="datetime-local"
                value={form.expiresAt}
                onChange={(e) =>
                  setForm({ ...form, expiresAt: e.target.value })
                }
                className="w-full rounded-lg border px-3 py-2"
              />
            </label>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) =>
                setForm({ ...form, isActive: e.target.checked })
              }
            />
            Coupon Active
          </label>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : editingId ? "Update Coupon" : "Create Coupon"}
            </button>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border px-5 py-2"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search coupon code..."
          className="w-full rounded-lg border px-4 py-2"
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border px-4 py-2"
        >
          <option value="all">All Coupons</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
        {loading ? (
          <p className="p-8 text-center text-gray-500">
            Loading coupons...
          </p>
        ) : coupons.length === 0 ? (
          <p className="p-8 text-center text-gray-500">
            No coupons found.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-4">Coupon</th>
                <th className="p-4">Discount</th>
                <th className="p-4">Usage</th>
                <th className="p-4">Expiry</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon._id} className="border-t">
                  <td className="p-4">
                    <p className="font-semibold">{coupon.code}</p>
                    <p className="text-xs text-gray-500">
                      {coupon.description}
                    </p>
                  </td>

                  <td className="p-4 font-medium">
                    {formatDiscount(coupon)}
                  </td>

                  <td className="p-4">
                    {coupon.usageCount} /{" "}
                    {coupon.usageLimit === 0
                      ? "Unlimited"
                      : coupon.usageLimit}
                  </td>

                  <td className="p-4">
                    {new Date(coupon.expiresAt).toLocaleDateString()}
                  </td>

                  <td className="p-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs ${
                        coupon.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {coupon.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="space-x-3 whitespace-nowrap p-4">
                    <button
                      onClick={() => openEditForm(coupon)}
                      className="font-medium text-blue-600 hover:underline"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(coupon._id)}
                      className="font-medium text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}