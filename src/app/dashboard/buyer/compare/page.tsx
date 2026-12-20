"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  GitCompareArrows,
  Loader2,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

type Product = {
  _id: string;
  name: string;
  description?: string;
  category?: string;
  categoryName?: string;
  price: number;
  stock?: number;
  rating?: number;
  totalSales?: number;
  sellerName?: string;
  image?: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function CompareProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  const getToken = async () => {
    const result = await authClient.token();
    return result.data?.token;
  };

  const fetchComparison = useCallback(async () => {
    try {
      setLoading(true);

      const token = await getToken();

      if (!token) {
        toast.error("Please login to view comparison");
        return;
      }

      const response = await fetch(`${API_URL}/api/comparison`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load comparison");
      }

      setProducts(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load comparison"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComparison();
  }, [fetchComparison]);

  const removeProduct = async (productId: string) => {
    try {
      setRemovingId(productId);

      const token = await getToken();

      if (!token) {
        toast.error("Please login first");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/comparison/${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to remove product");
      }

      setProducts(
        Array.isArray(result.data) ? result.data : []
      );

      toast.success("Product removed from comparison");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setRemovingId(null);
    }
  };

  const clearComparison = async () => {
    try {
      setClearing(true);

      const token = await getToken();

      if (!token) {
        toast.error("Please login first");
        return;
      }

      const response = await fetch(`${API_URL}/api/comparison`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to clear comparison");
      }

      setProducts([]);
      toast.success("Comparison cleared successfully");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setClearing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <GitCompareArrows className="h-4 w-4" />
            Buyer Dashboard
            <span>/</span>
            Compare Products
          </div>

          <h1 className="text-2xl font-bold tracking-tight">
            Compare Products
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Compare product details and choose the right product.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full border px-3 py-1.5 text-sm">
            {products.length}/4 Products
          </span>

          {products.length > 0 && (
            <button
              onClick={clearComparison}
              disabled={clearing}
              className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              {clearing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-teal-600">
            <GitCompareArrows className="h-8 w-8" />
          </div>

          <h2 className="text-xl font-semibold">
            No Products to Compare
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            You have not added any products to your comparison list yet.
            Explore products and add up to four products to compare.
          </p>

          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700"
          >
            Explore Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <>
          {/* Product Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <div
                key={product._id}
                className="relative overflow-hidden rounded-xl border bg-card"
              >
                <button
                  onClick={() => removeProduct(product._id)}
                  disabled={removingId === product._id}
                  title="Remove product"
                  className="absolute right-3 top-3 z-10 rounded-full bg-background p-2 shadow transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                >
                  {removingId === product._id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <X className="h-4 w-4" />
                  )}
                </button>

                <div className="flex h-40 items-center justify-center bg-muted">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ShoppingBag className="h-12 w-12 text-muted-foreground" />
                  )}
                </div>

                <div className="space-y-2 p-4">
                  <h3 className="line-clamp-2 font-semibold">
                    {product.name}
                  </h3>

                  <p className="text-lg font-bold text-teal-600">
                    ${Number(product.price || 0).toFixed(2)}
                  </p>

                  <Link
                    href={`/products/${product._id}`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-teal-600 hover:underline"
                  >
                    View Product
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Comparison Table */}
          <div className="overflow-hidden rounded-xl border">
            <div className="border-b bg-muted/40 px-5 py-4">
              <h2 className="font-semibold">Product Comparison Details</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Compare important information side by side.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-sm">
                <tbody>
                  {[
                    {
                      label: "Product Name",
                      value: (p: Product) => p.name || "N/A",
                    },
                    {
                      label: "Price",
                      value: (p: Product) =>
                        `$${Number(p.price || 0).toFixed(2)}`,
                    },
                    {
                      label: "Category",
                      value: (p: Product) =>
                        p.categoryName || p.category || "N/A",
                    },
                    {
                      label: "Seller",
                      value: (p: Product) => p.sellerName || "N/A",
                    },
                    {
                      label: "Rating",
                      value: (p: Product) =>
                        p.rating !== undefined
                          ? `⭐ ${p.rating}`
                          : "Not rated",
                    },
                    {
                      label: "Available Stock",
                      value: (p: Product) =>
                        p.stock !== undefined ? p.stock : "N/A",
                    },
                    {
                      label: "Total Sales",
                      value: (p: Product) =>
                        p.totalSales !== undefined
                          ? p.totalSales
                          : "N/A",
                    },
                    {
                      label: "Description",
                      value: (p: Product) =>
                        p.description || "No description available",
                    },
                  ].map((row) => (
                    <tr
                      key={row.label}
                      className="border-b last:border-b-0"
                    >
                      <th className="w-40 bg-muted/30 px-4 py-4 text-left font-semibold">
                        {row.label}
                      </th>

                      {products.map((product) => (
                        <td
                          key={product._id}
                          className="min-w-[180px] px-4 py-4"
                        >
                          {row.value(product)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Link
        href="/products"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-teal-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Continue Exploring Products
      </Link>
    </div>
  );
}