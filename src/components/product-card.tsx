"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Star, Heart } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export type ProductPreview = {
  _id: string;
  name: string;
  category: string;
  price: number;
  rating?: number;
  sellerName?: string;
  badge?: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export function ProductCard({ product }: { product: ProductPreview }) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkWishlist() {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) return;

        const response = await fetch(`${API_URL}/api/wishlist`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (!response.ok) return;

        const result = await response.json();

        if (active && Array.isArray(result.products)) {
          setIsWishlisted(
            result.products.some(
              (item: { _id: string }) => item._id === product._id
            )
          );
        }
      } catch {
        // Wishlist status is optional when the user is not logged in.
      }
    }

    checkWishlist();

    return () => {
      active = false;
    };
  }, [product._id]);

  const toggleWishlist = async () => {
    if (loading) return;

    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please login to use your wishlist.");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/wishlist/${product._id}`,
        {
          method: isWishlisted ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Wishlist update failed.");
      }

      setIsWishlisted(!isWishlisted);

      toast.success(
        isWishlisted
          ? "Removed from wishlist."
          : "Added to wishlist."
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <article className="pm-card group overflow-hidden p-3 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative grid aspect-[16/10] place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-blue-500/20 via-cyan-400/10 to-indigo-500/30">
        <div className="grid h-16 w-16 place-items-center rounded-2xl border border-white/30 bg-blue-500 text-2xl font-black text-white shadow-xl">
          P
        </div>

        {product.badge && (
          <span className="absolute right-3 top-3 rounded-full bg-blue-500 px-3 py-1 text-xs font-bold text-white">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={toggleWishlist}
          disabled={loading}
          aria-label={
            isWishlisted ? "Remove from wishlist" : "Add to wishlist"
          }
          title={
            isWishlisted ? "Remove from wishlist" : "Add to wishlist"
          }
          className="absolute left-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-white/40 bg-white/90 shadow-md transition hover:scale-110 disabled:opacity-50"
        >
          <Heart
            size={20}
            className={
              isWishlisted
                ? "fill-red-500 text-red-500"
                : "text-gray-700"
            }
          />
        </button>
      </div>

      <div className="px-1 pb-1 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wider pm-muted">
          {product.category}
        </p>

        <h3 className="mt-1 line-clamp-1 text-base font-bold">
          {product.name}
        </h3>

        <div className="mt-2 flex items-center justify-between text-xs pm-muted">
          <span>{product.sellerName || "PixelMart Creator"}</span>

          <span className="inline-flex items-center gap-1">
            <Star
              size={13}
              className="fill-amber-400 text-amber-400"
            />
            {product.rating ?? "New"}
          </span>
        </div>

        <div
          className="mt-4 flex items-center justify-between border-t pt-3"
          style={{ borderColor: "var(--border)" }}
        >
          <strong className="text-lg">
            ${product.price.toFixed(2)}
          </strong>

          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-sm font-bold text-blue-500"
          >
            Explore <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}