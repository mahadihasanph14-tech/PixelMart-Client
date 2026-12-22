"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  Package,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";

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

interface Category {
  _id: string;
  name: string;
  slug: string;
}

export default function ExplorePage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState(
    searchParams.get("q") || ""
  );

  const query = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";

  // Keep search input synchronized with URL.
  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  // Load active categories from backend.
  useEffect(() => {
    let active = true;

    async function fetchCategories() {
      try {
        setCategoriesLoading(true);

        const response = await fetch(`${API_URL}/api/categories`, {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load categories."
          );
        }

        if (active) {
          setCategories(result.categories || []);
        }
      } catch (err) {
        console.error("Category loading error:", err);
      } finally {
        if (active) {
          setCategoriesLoading(false);
        }
      }
    }

    fetchCategories();

    return () => {
      active = false;
    };
  }, []);

  // Load products using backend search and category filters.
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
          throw new Error(
            result.message || "Failed to load products."
          );
        }

        if (active) {
          setProducts(result.items || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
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

  // Search products while preserving selected category.
  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams();

    const search = searchInput.trim();

    if (search) params.set("q", search);
    if (category) params.set("category", category);

    params.set("page", "1");

    router.push(`/explore?${params.toString()}`);
  }

  // Change category and reset pagination.
  function handleCategoryChange(value: string) {
    const params = new URLSearchParams();

    if (query) params.set("q", query);
    if (value) params.set("category", value);

    params.set("page", "1");

    router.push(`/explore?${params.toString()}`);
  }

  // Clear search and category filters.
  function clearFilters() {
    setSearchInput("");
    router.push("/explore");
  }

  return (
    <>
      <SiteHeader />

      <main className="container-pm min-h-[75vh] py-14">
        {/* Heading */}
        <p className="text-xs font-bold uppercase tracking-[.2em] text-blue-500">
          Marketplace
        </p>

        <h1 className="mt-2 text-4xl font-black">
          Explore Products
        </h1>

        <p className="mt-3 pm-muted">
          Discover digital assets made by independent creators.
        </p>

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="pm-card mt-8 flex max-w-2xl items-center gap-3 p-2"
        >
          <Search className="ml-2 shrink-0 pm-muted" />

          <input
            name="q"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search products..."
            className="min-w-0 flex-1 bg-transparent p-3 outline-none"
          />

          <button type="submit" className="pm-button">
            Search
          </button>
        </form>

        {/* Category Filter */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <SlidersHorizontal size={18} className="text-blue-500" />
            Filter by Category
          </div>

          <select
            value={category}
            onChange={(event) =>
              handleCategoryChange(event.target.value)
            }
            disabled={categoriesLoading}
            className="w-full max-w-xs rounded-xl border bg-transparent px-4 py-3 text-sm outline-none transition focus:border-blue-500 disabled:opacity-60"
            style={{
              borderColor: "var(--border)",
              color: "var(--foreground)",
            }}
          >
            <option value="" className="text-black">
              {categoriesLoading
                ? "Loading categories..."
                : "All Categories"}
            </option>

            {categories.map((item) => (
              <option
                key={item._id}
                value={item.name}
                className="text-black"
              >
                {item.name}
              </option>
            ))}
          </select>

          {(query || category) && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-semibold text-blue-500 hover:underline"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Results Heading */}
        <div className="mb-5 mt-10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">
              {category
                ? `${category} Products`
                : query
                  ? `Results for "${query}"`
                  : "All Products"}
            </h2>

            {query && category && (
              <p className="mt-1 text-sm pm-muted">
                Search: {query}
              </p>
            )}
          </div>

          <span className="text-sm pm-muted">
            {products.length} products
          </span>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="grid min-h-48 place-items-center">
            <RefreshCw
              className="animate-spin text-blue-500"
              size={30}
            />
          </div>
        ) : error ? (
          <div className="pm-card p-8 text-center">
            <p className="font-semibold text-red-500">
              {error}
            </p>

            <button
              onClick={() => router.refresh()}
              className="pm-button mt-4"
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          /* Empty State */
          <div className="pm-card py-16 text-center">
            <Package
              className="mx-auto text-blue-500"
              size={42}
            />

            <h3 className="mt-4 text-xl font-bold">
              No products found
            </h3>

            <p className="mt-2 pm-muted">
              {query || category
                ? "Try changing your search or category filter."
                : "No approved products are available right now."}
            </p>

            {(query || category) && (
              <button
                onClick={clearFilters}
                className="pm-button mt-6"
              >
                Clear Filters
              </button>
            )}

            {!query && !category && (
              <Link
                href="/dashboard"
                className="pm-button mt-6 inline-flex"
              >
                Go to Dashboard
              </Link>
            )}
          </div>
        ) : (
          /* Product Grid */
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
}