"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Star,
  MessageSquare,
  Search,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface SellerReview {
  _id: string;
  productId: string;
  productName: string;
  buyerId: string;
  buyerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export default function SellerReviewsPage() {
  const [reviews, setReviews] = useState<SellerReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("All");

  useEffect(() => {
    async function loadReviews() {
      try {
        const tokenResponse = await authClient.token();
        const token = tokenResponse.data?.token;

        if (!token) {
          throw new Error("Please log in to view customer reviews.");
        }

        const response = await fetch(
          `${API_URL}/api/reviews/seller`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            credentials: "include",
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load customer reviews."
          );
        }

        setReviews(
          Array.isArray(data.reviews) ? data.reviews : []
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadReviews();
  }, []);

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const matchesSearch =
        review.productName
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        review.buyerName
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        review.comment
          ?.toLowerCase()
          .includes(search.toLowerCase());

      const matchesRating =
        ratingFilter === "All" ||
        review.rating === Number(ratingFilter);

      return matchesSearch && matchesRating;
    });
  }, [reviews, search, ratingFilter]);

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) /
        reviews.length
      : 0;

  const fiveStarReviews = reviews.filter(
    (review) => review.rating === 5
  ).length;

  const fourStarReviews = reviews.filter(
    (review) => review.rating === 4
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin" size={36} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">
          Customer Reviews
        </h1>
        <p className="pm-muted mt-2">
          See what customers think about your products.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-500">
          <AlertCircle size={20} />
          <p>{error}</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="pm-card p-5">
          <div className="flex items-center justify-between">
            <p className="pm-muted text-sm">Total Reviews</p>
            <MessageSquare size={20} className="text-primary" />
          </div>
          <h2 className="mt-3 text-3xl font-bold">
            {reviews.length}
          </h2>
        </div>

        <div className="pm-card p-5">
          <div className="flex items-center justify-between">
            <p className="pm-muted text-sm">Average Rating</p>
            <Star size={20} className="text-yellow-500" />
          </div>
          <h2 className="mt-3 text-3xl font-bold">
            {averageRating.toFixed(1)} / 5
          </h2>
        </div>

        <div className="pm-card p-5">
          <div className="flex items-center justify-between">
            <p className="pm-muted text-sm">5 Star Reviews</p>
            <Star size={20} className="text-yellow-500" />
          </div>
          <h2 className="mt-3 text-3xl font-bold">
            {fiveStarReviews}
          </h2>
        </div>

        <div className="pm-card p-5">
          <div className="flex items-center justify-between">
            <p className="pm-muted text-sm">4 Star Reviews</p>
            <Star size={20} className="text-yellow-500" />
          </div>
          <h2 className="mt-3 text-3xl font-bold">
            {fourStarReviews}
          </h2>
        </div>
      </div>

      <div className="pm-card space-y-4 p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="pm-muted absolute left-3 top-1/2 -translate-y-1/2"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product, customer or review..."
              className="pm-input w-full pl-10"
            />
          </div>

          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="pm-input sm:w-44"
          >
            <option value="All">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>

        {filteredReviews.length === 0 ? (
          <div className="py-12 text-center">
            <MessageSquare
              size={42}
              className="pm-muted mx-auto mb-3"
            />
            <h3 className="text-lg font-bold">
              No Reviews Found
            </h3>
            <p className="pm-muted mt-2 text-sm">
              {reviews.length === 0
                ? "Customer reviews will appear here after they review your products."
                : "Try changing your search or rating filter."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReviews.map((review) => (
              <div
                key={review._id}
                className="rounded-xl border p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row">
                  <div>
                    <h3 className="font-bold">
                      {review.productName}
                    </h3>
                    <p className="pm-muted mt-1 text-sm">
                      Reviewed by {review.buyerName}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        size={17}
                        className={
                          index < review.rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-400"
                        }
                      />
                    ))}
                    <span className="ml-1 text-sm font-semibold">
                      {review.rating}/5
                    </span>
                  </div>
                </div>

                <p className="mt-4 leading-7">
                  {review.comment}
                </p>

                <p className="pm-muted mt-4 text-xs">
                  {new Date(review.createdAt).toLocaleDateString(
                    "en-US",
                    {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    }
                  )}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}