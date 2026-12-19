"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  RefreshCw,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Package,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type ProductStatus = "Pending" | "Approved" | "Rejected";

interface Product {
  _id: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  stock: number;
  image?: string;
  sellerId: string;
  sellerName?: string;
  status: ProductStatus;
  totalSales?: number;
  createdAt: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const fetchProducts = useCallback(async () => {
    setLoading(true);

    try {
      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        toast.error("Authentication failed. Please login again.");
        return;
      }

      const response = await fetch(`${API_URL}/api/products/admin/all`, {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load products");
      }

      setProducts(result.products || []);
    } catch (error) {
      console.error("Admin products error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load products"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  async function updateStatus(
    productId: string,
    status: "Approved" | "Rejected"
  ) {
    const confirmed = window.confirm(
      `Are you sure you want to ${status.toLowerCase()} this product?`
    );

    if (!confirmed) return;

    setUpdatingId(productId);

    try {
      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        toast.error("Authentication failed. Please login again.");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/products/${productId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Status update failed");
      }

      toast.success(`Product ${status.toLowerCase()} successfully!`);

      await fetchProducts();
    } catch (error) {
      console.error("Product status error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredProducts = products.filter((product) => {
    const keyword = search.toLowerCase();

    return (
      product.name?.toLowerCase().includes(keyword) ||
      product.category?.toLowerCase().includes(keyword) ||
      product.sellerName?.toLowerCase().includes(keyword) ||
      product.sellerId?.toLowerCase().includes(keyword) ||
      product.status?.toLowerCase().includes(keyword)
    );
  });

  const total = products.length;
  const approved = products.filter(
    (p) => p.status === "Approved"
  ).length;
  const pending = products.filter(
    (p) => p.status === "Pending"
  ).length;
  const rejected = products.filter(
    (p) => p.status === "Rejected"
  ).length;

  const stats = [
    {
      label: "Total Products",
      value: total,
      icon: Package,
      color: "text-blue-600 bg-blue-100 dark:bg-blue-950",
    },
    {
      label: "Approved",
      value: approved,
      icon: CheckCircle,
      color: "text-green-600 bg-green-100 dark:bg-green-950",
    },
    {
      label: "Pending",
      value: pending,
      icon: Clock,
      color: "text-orange-600 bg-orange-100 dark:bg-orange-950",
    },
    {
      label: "Rejected",
      value: rejected,
      icon: XCircle,
      color: "text-red-600 bg-red-100 dark:bg-red-950",
    },
  ];

  function statusBadge(status: ProductStatus) {
    const styles = {
      Approved:
        "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400",
      Pending:
        "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-400",
      Rejected:
        "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400",
    };

    return (
      <span
        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
      >
        {status}
      </span>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">Product Management</h1>
          <p className="mt-2 pm-muted">
            Review and manage all marketplace products.
          </p>
        </div>

        <button
          onClick={fetchProducts}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 py-2.5 font-semibold transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {stat.label}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold">
                    {loading ? "—" : stat.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={19}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search product, seller, category or status..."
          className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-11 pr-4 outline-none focus:border-orange-500 dark:border-gray-700 dark:bg-gray-900"
        />
      </div>

      {/* Products Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="border-b border-gray-200 p-5 dark:border-gray-800">
          <h2 className="text-lg font-bold">All Products</h2>
          <p className="mt-1 text-sm text-gray-500">
            {filteredProducts.length} products found
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center">
            <Package
              size={42}
              className="mx-auto mb-3 text-gray-400"
            />

            <h3 className="font-semibold">No products found</h3>

            <p className="mt-1 text-sm text-gray-500">
              Products submitted by sellers will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                <tr>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Seller</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Stock</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Submitted</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {filteredProducts.map((product) => (
                  <tr
                    key={product._id}
                    className="transition hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-11 w-11 rounded-lg border object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
                            <Package size={20} />
                          </div>
                        )}

                        <div>
                          <p className="font-semibold">
                            {product.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            ID: {product._id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      {product.sellerName || product.sellerId}
                    </td>

                    <td className="px-5 py-4">
                      {product.category}
                    </td>

                    <td className="px-5 py-4 font-semibold">
                      ${Number(product.price).toFixed(2)}
                    </td>

                    <td className="px-5 py-4">
                      {product.stock}
                    </td>

                    <td className="px-5 py-4">
                      {statusBadge(product.status)}
                    </td>

                    <td className="px-5 py-4 text-gray-500">
                      {product.createdAt
                        ? new Date(product.createdAt).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      {product.status === "Pending" ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              updateStatus(product._id, "Approved")
                            }
                            disabled={updatingId === product._id}
                            title="Approve product"
                            className="rounded-lg bg-green-100 p-2 text-green-700 transition hover:bg-green-200 disabled:opacity-50 dark:bg-green-950 dark:text-green-400"
                          >
                            <CheckCircle size={18} />
                          </button>

                          <button
                            onClick={() =>
                              updateStatus(product._id, "Rejected")
                            }
                            disabled={updatingId === product._id}
                            title="Reject product"
                            className="rounded-lg bg-red-100 p-2 text-red-700 transition hover:bg-red-200 disabled:opacity-50 dark:bg-red-950 dark:text-red-400"
                          >
                            <XCircle size={18} />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">
                          Reviewed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}