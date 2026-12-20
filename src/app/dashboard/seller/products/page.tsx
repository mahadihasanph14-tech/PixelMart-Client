"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Package,
  Trash2,
  RefreshCw,
  Star,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Product = {
  _id: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  image?: string;
  status: "Pending" | "Approved" | "Rejected";
  totalSales?: number;
  averageRating?: number;
  reviewCount?: number;
  createdAt?: string;
};

export default function SellerProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please login again.");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/products/seller`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load products."
        );
      }

      const productList = Array.isArray(result.items)
        ? result.items
        : Array.isArray(result.products)
          ? result.products
          : [];

      setProducts(productList);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  async function deleteProduct(productId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(productId);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please login again.");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/products/${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Product deletion failed."
        );
      }

      setProducts((previous) =>
        previous.filter((product) => product._id !== productId)
      );

      toast.success("Product deleted successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not delete product."
      );
    } finally {
      setDeletingId(null);
    }
  }

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.category.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      product.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  function statusStyle(status: Product["status"]) {
    if (status === "Approved") {
      return "bg-green-500/10 text-green-500";
    }

    if (status === "Rejected") {
      return "bg-red-500/10 text-red-500";
    }

    return "bg-amber-500/10 text-amber-500";
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            My Products
          </h1>
          <p className="mt-1 pm-muted">
            Manage your marketplace products.
          </p>
        </div>

        <Link
          href="/dashboard/seller/products/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Product
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="pm-card rounded-2xl p-5">
          <Package className="mb-3 text-blue-500" size={23} />
          <p className="text-sm pm-muted">Total Products</p>
          <h2 className="mt-1 text-2xl font-bold">
            {products.length}
          </h2>
        </div>

        <div className="pm-card rounded-2xl p-5">
          <Package className="mb-3 text-green-500" size={23} />
          <p className="text-sm pm-muted">Approved Products</p>
          <h2 className="mt-1 text-2xl font-bold">
            {products.filter((p) => p.status === "Approved").length}
          </h2>
        </div>

        <div className="pm-card rounded-2xl p-5">
          <Package className="mb-3 text-amber-500" size={23} />
          <p className="text-sm pm-muted">Pending Products</p>
          <h2 className="mt-1 text-2xl font-bold">
            {products.filter((p) => p.status === "Pending").length}
          </h2>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="pm-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 pm-muted"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products..."
            className="w-full rounded-xl border bg-transparent py-3 pl-10 pr-4 outline-none"
            style={{ borderColor: "var(--border)" }}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-xl border bg-transparent px-4 py-3 outline-none"
          style={{ borderColor: "var(--border)" }}
        >
          <option value="All">All Status</option>
          <option value="Approved">Approved</option>
          <option value="Pending">Pending</option>
          <option value="Rejected">Rejected</option>
        </select>

        <button
          onClick={loadProducts}
          className="inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3"
          style={{ borderColor: "var(--border)" }}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Product List */}
      <div className="pm-card overflow-hidden rounded-2xl">
        <div
          className="border-b p-5"
          style={{ borderColor: "var(--border)" }}
        >
          <h2 className="font-bold">Product List</h2>
          <p className="mt-1 text-sm pm-muted">
            {filteredProducts.length} products found
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center pm-muted">
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-10 text-center">
            <Package
              size={40}
              className="mx-auto mb-3 pm-muted"
            />
            <h3 className="font-semibold">No products found</h3>
            <p className="mt-1 text-sm pm-muted">
              Add a product or change your search filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="pm-muted">
                <tr>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Sales</th>
                  <th className="px-5 py-4">Rating</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr
                    key={product._id}
                    className="border-t"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <td className="min-w-[200px] px-5 py-4">
                      <div className="font-semibold">
                        {product.name}
                      </div>
                      <div className="mt-1 text-xs pm-muted">
                        {product.createdAt
                          ? new Date(product.createdAt).toLocaleDateString()
                          : "Recently added"}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      {product.category}
                    </td>

                    <td className="px-5 py-4 font-semibold">
                      ${Number(product.price).toFixed(2)}
                    </td>

                    <td className="px-5 py-4">
                      {product.totalSales || 0}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1">
                        <Star
                          size={14}
                          className="fill-amber-400 text-amber-400"
                        />
                        {product.averageRating
                          ? product.averageRating.toFixed(1)
                          : "New"}
                        <span className="pm-muted">
                          ({product.reviewCount || 0})
                        </span>
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                          product.status
                        )}`}
                      >
                        {product.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/dashboard/seller/products/${product._id}/edit`}
                          title="Edit product"
                          className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-blue-500 transition hover:bg-blue-500/10"
                          style={{ borderColor: "var(--border)" }}
                        >
                          <Pencil size={16} />
                          <span>Edit</span>
                        </Link>

                        <button
                          onClick={() => deleteProduct(product._id)}
                          disabled={deletingId === product._id}
                          title="Delete product"
                          className="rounded-lg p-2 text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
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