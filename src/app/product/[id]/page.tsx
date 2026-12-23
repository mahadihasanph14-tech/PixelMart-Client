"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ShoppingCart,
  Heart,
  GitCompareArrows,
  Star,
  Store,
  Package,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Product {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  image?: string;
  sellerId: string;
  sellerName?: string;
  averageRating?: number;
  reviewCount?: number;
  totalSales?: number;
  hasDigitalFile?: boolean;
  tags?: string[];
}

interface Review {
  _id: string;
  buyerName?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export default function ProductDetailsPage() {
  const params = useParams();
  const id = String(params.id);

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [cartLoading, setCartLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [compareLoading, setCompareLoading] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isCompared, setIsCompared] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        setLoading(true);

        const response = await fetch(`${API_URL}/api/products/${id}`, {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Product not found");
        }

        if (active) {
          setProduct(result.product);
          setReviews(result.reviews || []);
          setRelatedProducts(result.relatedProducts || []);
        }
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Unable to load product"
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProduct();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let active = true;

    async function checkSavedStatus() {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;
        if (!token) return;

        const [wishlistRes, compareRes] = await Promise.all([
          fetch(`${API_URL}/api/wishlist`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/api/comparison`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (wishlistRes.ok) {
          const data = await wishlistRes.json();
          if (active) {
            setIsWishlisted(
              (data.products || []).some(
                (item: Product) => item._id === id
              )
            );
          }
        }

        if (compareRes.ok) {
          const data = await compareRes.json();
          if (active) {
            setIsCompared(
              (data.data || []).some(
                (item: Product) => item._id === id
              )
            );
          }
        }
      } catch {
        // Optional status checks.
      }
    }

    checkSavedStatus();

    return () => {
      active = false;
    };
  }, [id]);

  async function getToken() {
    const tokenResult = await authClient.token();
    const token = tokenResult.data?.token;

    if (!token) {
      toast.error("Please login first.");
      return null;
    }

    return token;
  }

  async function addToCart() {
    if (!product || cartLoading) return;

    try {
      setCartLoading(true);
      const token = await getToken();
      if (!token) return;

      const response = await fetch(`${API_URL}/api/cart/items`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product._id,
          quantity,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not add product to cart");
      }

      toast.success("Product added to cart!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setCartLoading(false);
    }
  }

  async function toggleSaved(type: "wishlist" | "compare") {
    if (!product) return;

    const isWishlist = type === "wishlist";
    const busy = isWishlist ? wishlistLoading : compareLoading;

    if (busy) return;

    try {
      if (isWishlist) setWishlistLoading(true);
      else setCompareLoading(true);

      const token = await getToken();
      if (!token) return;

      const current = isWishlist ? isWishlisted : isCompared;
      const endpoint = isWishlist ? "wishlist" : "comparison";

      const response = await fetch(
        `${API_URL}/api/${endpoint}/${product._id}`,
        {
          method: current ? "DELETE" : "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Update failed");
      }

      if (isWishlist) setIsWishlisted(!current);
      else setIsCompared(!current);

      toast.success(
        current ? "Removed successfully." : "Added successfully."
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      if (isWishlist) setWishlistLoading(false);
      else setCompareLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="grid min-h-[60vh] place-items-center">
        <Loader2 className="animate-spin text-blue-500" size={36} />
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Product not found</h1>
        <Link href="/explore" className="mt-5 inline-block text-blue-500">
          Back to Explore
        </Link>
      </main>
    );
  }

  const averageRating = product.averageRating || 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <Link
        href="/explore"
        className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-blue-500"
      >
        <ArrowLeft size={17} /> Back to Explore
      </Link>

      <section className="grid gap-10 lg:grid-cols-2">
        <div className="flex min-h-[320px] items-center justify-center overflow-hidden rounded-3xl border bg-gradient-to-br from-blue-500/10 via-cyan-400/10 to-indigo-500/20 p-6"
          style={{ borderColor: "var(--border)" }}
        >
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="max-h-[480px] w-full rounded-2xl object-contain"
            />
          ) : (
            <div className="grid h-32 w-32 place-items-center rounded-3xl bg-blue-600 text-6xl font-black text-white">
              P
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center">
          <span className="w-fit rounded-full bg-blue-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-500">
            {product.category}
          </span>

          <h1 className="mt-4 text-3xl font-black tracking-tight md:text-4xl">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm pm-muted">
            <span className="inline-flex items-center gap-1">
              <Star size={17} className="fill-amber-400 text-amber-400" />
              {averageRating > 0 ? averageRating.toFixed(1) : "New"}
              <span>({product.reviewCount || 0} reviews)</span>
            </span>
            <span>{product.totalSales || 0} sales</span>
          </div>

          <p className="mt-6 text-3xl font-black text-blue-500">
            ${product.price.toFixed(2)}
          </p>

          <p className="mt-5 whitespace-pre-line leading-7 pm-muted">
            {product.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-2 rounded-xl border px-3 py-2"
              style={{ borderColor: "var(--border)" }}
            >
              <Package size={17} />
              {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
            </span>

            {product.hasDigitalFile && (
              <span className="inline-flex items-center gap-2 rounded-xl border px-3 py-2"
                style={{ borderColor: "var(--border)" }}
              >
                <ShieldCheck size={17} /> Digital Download
              </span>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-xl border"
              style={{ borderColor: "var(--border)" }}
            >
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-4 py-3 font-bold"
              >
                −
              </button>
              <span className="min-w-8 text-center font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock, q + 1))
                }
                disabled={quantity >= product.stock}
                className="px-4 py-3 font-bold disabled:opacity-40"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={addToCart}
              disabled={cartLoading || product.stock < 1}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <ShoppingCart size={18} />
              {cartLoading ? "Adding..." : "Add to Cart"}
            </button>
          </div>

          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => toggleSaved("wishlist")}
              disabled={wishlistLoading}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold"
              style={{ borderColor: "var(--border)" }}
            >
              <Heart
                size={18}
                className={isWishlisted ? "fill-red-500 text-red-500" : ""}
              />
              {isWishlisted ? "Wishlisted" : "Wishlist"}
            </button>

            <button
              type="button"
              onClick={() => toggleSaved("compare")}
              disabled={compareLoading}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold"
              style={{ borderColor: "var(--border)" }}
            >
              <GitCompareArrows size={18} />
              {isCompared ? "Compared" : "Compare"}
            </button>
          </div>

          <Link
            href={`/seller/${product.sellerId}`}
            className="mt-7 flex items-center gap-3 rounded-2xl border p-4 transition hover:border-blue-500"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-500/10 text-blue-500">
              <Store size={21} />
            </div>
            <div>
              <p className="text-xs pm-muted">Sold by</p>
              <p className="font-bold">
                {product.sellerName || "PixelMart Seller"}
              </p>
            </div>
          </Link>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-black">Customer Reviews</h2>

        {reviews.length === 0 ? (
          <p className="mt-5 rounded-2xl border p-6 pm-muted"
            style={{ borderColor: "var(--border)" }}
          >
            No reviews yet. Be the first to review this product.
          </p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {reviews.map((review) => (
              <article
                key={review._id}
                className="rounded-2xl border p-5"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="flex items-center justify-between gap-3">
                  <strong>{review.buyerName || "Verified Buyer"}</strong>
                  <span className="inline-flex items-center gap-1 text-sm font-bold">
                    <Star size={15} className="fill-amber-400 text-amber-400" />
                    {review.rating}/5
                  </span>
                </div>
                <p className="mt-3 leading-6 pm-muted">{review.comment}</p>
                <p className="mt-4 text-xs pm-muted">
                  {new Date(review.createdAt).toLocaleDateString()}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-black">Related Products</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <Link
                key={item._id}
                href={`/product/${item._id}`}
                className="rounded-2xl border p-4 transition hover:-translate-y-1 hover:border-blue-500"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="grid aspect-video place-items-center overflow-hidden rounded-xl bg-blue-500/10">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-black text-blue-500">P</span>
                  )}
                </div>
                <h3 className="mt-3 line-clamp-1 font-bold">{item.name}</h3>
                <p className="mt-2 font-black text-blue-500">
                  ${item.price.toFixed(2)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}