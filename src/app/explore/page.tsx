"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, Package, RefreshCw } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { ProductCard, ProductPreview } from "@/components/product-card";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Product = ProductPreview & {
  _id: string;
  description?: string;
  stock?: number;
  totalSales?: number;
  image?: string;
};

export default function ExplorePage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const query = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";

  useEffect(() => {
    let active = true;

    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams();

        if (query) params.set("q", query);
        if (category) params.set("category", category);

        params.set("page", "1");
        params.set("limit", "24");

        const response = await fetch(
          `${API_URL}/api/products?${params.toString()}`,
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load products.");
        }

        if (active) {
          setProducts(result.items || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProducts();

    return () => {
      active = false;
    };
  }, [query, category]);

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const search = String(formData.get("q") || "").trim();

    const params = new URLSearchParams();

    if (search) params.set("q", search);
    if (category) params.set("category", category);

    router.push(`/explore?${params.toString()}`);
  }

  return (
    <>
      <SiteHeader />

      <main className="container-pm min-h-[75vh] py-14">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-blue-500">
          Marketplace
        </p>

        <h1 className="mt-2 text-4xl font-black">Explore Products</h1>

        <p className="mt-3 pm-muted">
          Discover digital assets made by independent creators.
        </p>

        <form
          onSubmit={handleSearch}
          className="pm-card mt-8 flex max-w-2xl items-center gap-3 p-2"
        >
          <Search className="ml-2 pm-muted" />

          <input
            name="q"
            defaultValue={query}
            placeholder="Search products..."
            className="min-w-0 flex-1 bg-transparent p-3 outline-none"
          />

          <button type="submit" className="pm-button">
            Search
          </button>
        </form>

        <div className="mb-5 mt-10 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            {query ? `Results for "${query}"` : "All Products"}
          </h2>

          <span className="text-sm pm-muted">
            {products.length} products
          </span>
        </div>

        {loading ? (
          <div className="grid min-h-48 place-items-center">
            <RefreshCw className="animate-spin text-blue-500" size={30} />
          </div>
        ) : error ? (
          <div className="pm-card p-8 text-center">
            <p className="font-semibold text-red-500">{error}</p>
            <button
              onClick={() => router.refresh()}
              className="pm-button mt-4"
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="pm-card py-16 text-center">
            <Package className="mx-auto text-blue-500" size={42} />

            <h3 className="mt-4 text-xl font-bold">
              No products found
            </h3>

            <p className="mt-2 pm-muted">
              No approved products are available right now.
            </p>

            <Link href="/dashboard" className="pm-button mt-6 inline-flex">
              Go to Dashboard
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}