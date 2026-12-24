"use client";

import { useState } from "react";
import {
  Sparkles,
  Search,
  Loader2,
  ArrowRight,
  WandSparkles,
} from "lucide-react";
import { ProductCard, type ProductPreview } from "@/components/product-card";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const suggestions = [
  "Modern dashboard UI kit",
  "Minimal logo design",
  "Creative website templates",
  "Professional 3D models",
];

type AIProduct = ProductPreview & {
  reason?: string;
};

export function AIProductSearch() {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<AIProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (value = query) => {
    const searchQuery = value.trim();

    if (!searchQuery) return;

    setQuery(searchQuery);
    setLoading(true);
    setError("");
    setProducts([]);

    try {
      const response = await fetch(`${API_URL}/api/ai/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          interests: searchQuery,
          category: "",
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "AI search failed.");
      }

      setProducts(result.recommendations || []);

      if (!result.recommendations?.length) {
        setError("No matching products found. Try another search.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1530] via-[#164e9b] to-[#087f9b] px-5 py-10 text-white shadow-xl sm:px-10 sm:py-14 lg:px-14">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wider text-cyan-100 backdrop-blur-sm">
            <Sparkles size={15} />
            POWERED BY GEMINI AI
          </div>

          <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Find your perfect
            <span className="block text-cyan-300">
              digital product with AI.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base">
            Tell us what you are looking for. Let AI understand your needs
            and discover digital products that match your creativity.
          </p>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleSearch();
            }}
            className="mx-auto mt-9 flex max-w-2xl flex-col gap-3 rounded-2xl border border-white/20 bg-white/10 p-2 shadow-2xl backdrop-blur-md sm:flex-row"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
              <WandSparkles
                size={21}
                className="shrink-0 text-cyan-300"
              />

              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Describe the digital product you need..."
                className="h-12 w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-blue-100/70"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-[#123d75] transition hover:bg-cyan-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search size={17} />
                  Discover with AI
                </>
              )}
            </button>
          </form>

          <div className="mt-6">
            <p className="mb-3 text-xs font-medium text-blue-100/80">
              Try searching for
            </p>

            <div className="flex flex-wrap justify-center gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    setQuery(suggestion);
                    handleSearch(suggestion);
                  }}
                  disabled={loading}
                  className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs text-white transition hover:border-cyan-300/70 hover:bg-white/20 disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-7 flex items-center justify-center gap-2 text-xs text-cyan-100/80">
            <Sparkles size={13} />
            Smart discovery. Relevant products. Powered by Gemini.
          </div>
        </div>

        {(loading || error || products.length > 0) && (
          <div className="relative mt-10 border-t border-white/20 pt-8">
            {loading && (
              <div className="flex flex-col items-center gap-3 py-8 text-sm text-blue-100">
                <Loader2 size={30} className="animate-spin text-cyan-300" />
                Finding products that match your needs...
              </div>
            )}

            {error && !loading && (
              <p className="py-5 text-center text-sm text-blue-100">
                {error}
              </p>
            )}

            {products.length > 0 && !loading && (
              <>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-cyan-200">
                      AI DISCOVERY RESULTS
                    </p>
                    <h3 className="mt-1 text-xl font-bold">
                      Products picked for you
                    </h3>
                  </div>

                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs text-blue-100">
                    {products.length} recommendations
                  </span>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {products.map((product) => (
                    <div key={product._id}>
                      <ProductCard product={product} />

                      {product.reason && (
                        <div className="mt-2 rounded-xl border border-white/15 bg-white/10 p-3">
                          <p className="flex items-center gap-2 text-xs font-semibold text-cyan-200">
                            <Sparkles size={13} />
                            Why AI picked this
                          </p>
                          <p className="mt-1 text-xs leading-5 text-blue-100">
                            {product.reason}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}