"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Star,
  Heart,
  GitCompareArrows,
  ShoppingCart,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export type ProductPreview = {
  _id: string;
  name: string;
  category: string;
  price: number;
  averageRating?: number;
  reviewCount?: number;
  rating?: number;
  sellerName?: string;
  badge?: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export function ProductCard({
  product,
}: {
  product: ProductPreview;
}) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isCompared, setIsCompared] = useState(false);

  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [compareLoading, setCompareLoading] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);

  const averageRating =
    product.averageRating ?? product.rating ?? 0;

  const reviewCount = product.reviewCount ?? 0;

  useEffect(() => {
    let active = true;

    async function checkProductStatus() {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) return;

        const [wishlistResponse, compareResponse] =
          await Promise.all([
            fetch(`${API_URL}/api/wishlist`, {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              cache: "no-store",
            }),
            fetch(`${API_URL}/api/comparison`, {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              cache: "no-store",
            }),
          ]);

        if (wishlistResponse.ok) {
          const result = await wishlistResponse.json();

          if (active && Array.isArray(result.products)) {
            setIsWishlisted(
              result.products.some(
                (item: { _id: string }) =>
                  item._id === product._id
              )
            );
          }
        }

        if (compareResponse.ok) {
          const result = await compareResponse.json();

          if (active && Array.isArray(result.data)) {
            setIsCompared(
              result.data.some(
                (item: { _id: string }) =>
                  item._id === product._id
              )
            );
          }
        }
      } catch {
        // Wishlist and comparison are optional.
      }
    }

    checkProductStatus();

    return () => {
      active = false;
    };
  }, [product._id]);

  const toggleWishlist = async () => {
    if (wishlistLoading) return;

    try {
      setWishlistLoading(true);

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
        throw new Error(
          result.message || "Wishlist update failed."
        );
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
      setWishlistLoading(false);
    }
  };

  const toggleComparison = async () => {
    if (compareLoading) return;

    try {
      setCompareLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please login to compare products.");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/comparison/${product._id}`,
        {
          method: isCompared ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Comparison update failed."
        );
      }

      setIsCompared(!isCompared);

      toast.success(
        isCompared
          ? "Removed from comparison."
          : "Added to comparison."
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setCompareLoading(false);
    }
  };

  // Add product to shopping cart
  const addToCart = async () => {
    if (cartLoading) return;

    try {
      setCartLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please login to add products to cart.");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/cart/items`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            productId: product._id,
            quantity: 1,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to add product to cart."
        );
      }

      toast.success("Product added to cart successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setCartLoading(false);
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

        {/* Wishlist */}
        <button
          type="button"
          onClick={toggleWishlist}
          disabled={wishlistLoading}
          aria-label={
            isWishlisted
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
          title={
            isWishlisted
              ? "Remove from wishlist"
              : "Add to wishlist"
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

        {/* Compare */}
        <button
          type="button"
          onClick={toggleComparison}
          disabled={compareLoading}
          aria-label={
            isCompared
              ? "Remove from comparison"
              : "Add to comparison"
          }
          title={
            isCompared
              ? "Remove from comparison"
              : "Add to comparison"
          }
          className={`absolute left-[3.75rem] top-3 grid h-10 w-10 place-items-center rounded-full border border-white/40 bg-white/90 shadow-md transition hover:scale-110 disabled:opacity-50 ${
            isCompared ? "text-teal-600" : "text-gray-700"
          }`}
        >
          <GitCompareArrows
            size={19}
            className={isCompared ? "text-teal-600" : ""}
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

        <div className="mt-2 flex items-center justify-between gap-2 text-xs pm-muted">
          <span className="truncate">
            {product.sellerName || "PixelMart Creator"}
          </span>

          <span className="inline-flex shrink-0 items-center gap-1">
            <Star
              size={13}
              className="fill-amber-400 text-amber-400"
            />

            {averageRating > 0
              ? averageRating.toFixed(1)
              : "New"}

            {reviewCount > 0 && (
              <span>({reviewCount})</span>
            )}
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

        {/* Add to Cart */}
        <button
          type="button"
          onClick={addToCart}
          disabled={cartLoading}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <ShoppingCart size={17} />

          {cartLoading ? "Adding..." : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}