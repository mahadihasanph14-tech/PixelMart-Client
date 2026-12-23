"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Search,
  Loader2,
  Star,
  ShoppingBag,
  WandSparkles,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Recommendation {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image?: string;
  averageRating?: number;
  reviewCount?: number;
  reason: string;
}

interface Category {
  _id: string;
  name: string;
}

export default function AIRecommendationsPage() {
  const [interests, setInterests] = useState("");
  const [category, setCategory] = useState("");
  const [budget, setBudget] = useState("");

  const [categories, setCategories] = useState<Category[]>([]);
  const [recommendations, setRecommendations] = useState<
    Recommendation[]
  >([]);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadCategories() {
    try {
      const response = await fetch(`${API_URL}/api/categories`, {
        cache: "no-store",
      });

      if (!response.ok) return;

      const result = await response.json();

      if (result.success && Array.isArray(result.categories)) {
        setCategories(result.categories);
      }
    } catch {
      console.error("Unable to load categories");
    }
  }

  async function generateRecommendations() {
    if (loading) return;

    if (interests.length > 500) {
      setError("Interests cannot exceed 500 characters.");
      return;
    }

    if (budget.trim() !== "") {
      const budgetValue = Number(budget);

      if (
        !Number.isFinite(budgetValue) ||
        budgetValue < 0 ||
        budgetValue > 1000000
      ) {
        setError("Please enter a valid budget between 0 and 1000000.");
        return;
      }
    }

    setLoading(true);
    setError("");
    setMessage("");
    setRecommendations([]);

    try {
      const response = await fetch(
        `${API_URL}/api/ai/recommendations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            interests: interests.trim(),
            category,
            budget: budget.trim() !== "" ? Number(budget) : undefined,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to generate recommendations."
        );
      }

      const validRecommendations = Array.isArray(
        result.recommendations
      )
        ? result.recommendations
        : [];

      setRecommendations(validRecommendations);

      setMessage(
        result.message || "Here are your recommendations."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  return (
    <div className="space-y-8 pb-10">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-violet-700 to-purple-700 p-8 text-white">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-purple-200">
            <Sparkles size={18} />
            PIXELMART INTELLIGENCE
          </div>

          <h1 className="text-3xl font-bold md:text-4xl">
            AI Product Recommendations
          </h1>

          <p className="mt-3 text-sm leading-6 text-purple-100 md:text-base">
            Tell us what you are looking for. Our Gemini AI assistant
            will discover products that match your interests and budget.
          </p>
        </div>

        <WandSparkles
          size={130}
          className="absolute -bottom-8 -right-5 text-white/10"
        />
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Find Your Perfect Products
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Set your preferences to get personalized recommendations.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
              What are you interested in?
            </label>

            <textarea
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="Example: I need professional design templates, business tools and productivity resources..."
              rows={3}
              maxLength={500}
              className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-3 text-sm outline-none focus:border-purple-500 dark:border-gray-700"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
              Preferred Category
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-3 text-sm outline-none focus:border-purple-500 dark:border-gray-700 dark:text-white"
            >
              <option value="" className="text-gray-900">
                Any Category
              </option>

              {categories.map((item) => (
                <option
                  key={item._id}
                  value={item.name}
                  className="text-gray-900"
                >
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
              Maximum Budget
            </label>

            <input
              type="number"
              min="0"
              max="1000000"
              step="0.01"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Enter your budget"
              className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-3 text-sm outline-none focus:border-purple-500 dark:border-gray-700"
            />
          </div>
        </div>

        <button
          onClick={generateRecommendations}
          disabled={loading}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3.5 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
        >
          {loading ? (
            <>
              <Loader2 size={19} className="animate-spin" />
              Finding Products...
            </>
          ) : (
            <>
              <Sparkles size={19} />
              Generate AI Recommendations
            </>
          )}
        </button>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      {recommendations.length > 0 && (
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Recommended For You
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {message}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {recommendations.map((product) => (
              <div
                key={product._id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="relative h-48 bg-gray-100 dark:bg-gray-800">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">
                      <ShoppingBag size={48} />
                    </div>
                  )}
                </div>

                <div className="space-y-3 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                      {product.category}
                    </span>

                    <span className="flex items-center gap-1 text-sm text-amber-500">
                      <Star size={15} fill="currentColor" />
                      {product.averageRating?.toFixed(1) || "New"}
                    </span>
                  </div>

                  <h3 className="line-clamp-2 text-lg font-bold text-gray-900 dark:text-white">
                    {product.name}
                  </h3>

                  <p className="line-clamp-2 text-sm text-gray-500">
                    {product.description}
                  </p>

                  <div className="rounded-xl bg-purple-50 p-3 dark:bg-purple-950/30">
                    <p className="mb-1 flex items-center gap-1 text-xs font-bold text-purple-700 dark:text-purple-300">
                      <Sparkles size={13} />
                      WHY AI RECOMMENDS THIS
                    </p>

                    <p className="text-xs leading-5 text-gray-600 dark:text-gray-300">
                      {product.reason}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
                    <span className="text-xl font-bold text-purple-700 dark:text-purple-400">
                      ${product.price.toFixed(2)}
                    </span>

                    <Link
                      href={`/products/${product._id}`}
                      className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 dark:bg-white dark:text-gray-900"
                    >
                      View Product
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {!loading &&
        recommendations.length === 0 &&
        message &&
        !error && (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center dark:border-gray-800 dark:bg-gray-900">
            <ShoppingBag className="mx-auto text-gray-400" size={40} />
            <h3 className="mt-4 font-bold text-gray-900 dark:text-white">
              No matching products found
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Try different interests or preferences.
            </p>
          </div>
        )}

      {!loading &&
        !message &&
        recommendations.length === 0 &&
        !error && (
          <div className="rounded-2xl border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
            <Search className="mx-auto text-purple-500" size={40} />
            <h3 className="mt-4 font-bold text-gray-900 dark:text-white">
              Ready to discover something amazing?
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Enter your preferences above and let Gemini AI find
              suitable products for you.
            </p>
          </div>
        )}
    </div>
  );
}