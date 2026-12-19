"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

type Product = {
  _id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image?: string;
  status: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function BuyerWishlistPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const fetchWishlist = useCallback(async () => {
    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please login again.");
        return;
      }

      const response = await fetch(`${API_URL}/api/wishlist`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load wishlist.");
      }

      setProducts(Array.isArray(result.products) ? result.products : []);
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
    fetchWishlist();
  }, [fetchWishlist]);

  const removeProduct = async (productId: string) => {
    try {
      setRemovingId(productId);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please login again.");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/wishlist/${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to remove product.");
      }

      setProducts(
        Array.isArray(result.products) ? result.products : []
      );

      toast.success("Product removed from wishlist.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to remove product."
      );
    } finally {
      setRemovingId(null);
    }
  };

  const availableProducts = products.filter(
    (product) => product.stock > 0
  ).length;

  const outOfStockProducts = products.filter(
    (product) => product.stock <= 0
  ).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Saved Products</p>
          <p className="mt-2 text-2xl font-bold">
            {loading ? "..." : products.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Total wishlist items
          </p>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Available</p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {loading ? "..." : availableProducts}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Currently available products
          </p>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Out of Stock</p>
          <p className="mt-2 text-2xl font-bold text-red-500">
            {loading ? "..." : outOfStockProducts}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Unavailable products
          </p>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">My Wishlist</h2>
            <p className="text-sm text-muted-foreground">
              Your favorite products saved in one place.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchWishlist}
              disabled={loading}
              className="rounded-lg border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50"
            >
              ↻ Refresh
            </button>

            <Link
              href="/explore"
              className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
            >
              Explore Products
            </Link>
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-muted-foreground">
            Loading wishlist...
          </p>
        ) : products.length === 0 ? (
          <div className="py-12 text-center">
            <p className="mb-3 text-muted-foreground">
              Your wishlist is empty. Save products you love!
            </p>

            <Link
              href="/explore"
              className="inline-block rounded-lg bg-primary px-5 py-2 text-sm text-primary-foreground"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="px-3 py-3">Product</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Price</th>
                  <th className="px-3 py-3">Availability</th>
                  <th className="px-3 py-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product._id} className="border-b last:border-0">
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-12 w-12 rounded-lg border object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted text-xs">
                            No Image
                          </div>
                        )}

                        <span className="font-medium">
                          {product.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-4">{product.category}</td>

                    <td className="px-3 py-4 font-semibold">
                      ${Number(product.price).toFixed(2)}
                    </td>

                    <td className="px-3 py-4">
                      {product.stock > 0 ? (
                        <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
                          In Stock
                        </span>
                      ) : (
                        <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
                          Out of Stock
                        </span>
                      )}
                    </td>

                    <td className="px-3 py-4">
                      <button
                        onClick={() => removeProduct(product._id)}
                        disabled={removingId === product._id}
                        className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        {removingId === product._id
                          ? "Removing..."
                          : "Remove"}
                      </button>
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