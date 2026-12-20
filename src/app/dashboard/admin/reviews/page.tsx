"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Review {
  _id: string;
  productId: string;
  productName: string;
  buyerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [rating, setRating] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getToken = async () => {
    const result = await authClient.token();
    return result?.data?.token;
  };

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      const params = new URLSearchParams({
        search,
        rating,
        page: String(pagination.page),
        limit: String(pagination.limit),
      });

      const response = await fetch(
        `${API_URL}/api/admin/reviews?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load reviews");
      }

      setReviews(result.reviews || []);
      setPagination((previous) => ({
        ...previous,
        ...(result.pagination || {}),
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  }, [search, rating, pagination.page, pagination.limit]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReviews();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchReviews]);

  const handleDelete = async (reviewId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?",
    );

    if (!confirmed) return;

    try {
      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/admin/reviews/${reviewId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete review");
      }

      alert("Review deleted successfully.");

      if (reviews.length === 1 && pagination.page > 1) {
        setPagination((previous) => ({
          ...previous,
          page: previous.page - 1,
        }));
      } else {
        fetchReviews();
      }
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Something went wrong",
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Review Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Monitor and manage customer product reviews.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Reviews</p>
          <h2 className="mt-2 text-3xl font-bold">
            {pagination.total}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Current Page</p>
          <h2 className="mt-2 text-3xl font-bold">
            {pagination.page} / {pagination.totalPages || 1}
          </h2>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          placeholder="Search product, buyer or comment..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPagination((previous) => ({
              ...previous,
              page: 1,
            }));
          }}
          className="w-full rounded-lg border px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
        />

        <select
          value={rating}
          onChange={(e) => {
            setRating(e.target.value);
            setPagination((previous) => ({
              ...previous,
              page: 1,
            }));
          }}
          className="rounded-lg border px-4 py-2"
        >
          <option value="all">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3">3 Stars</option>
          <option value="2">2 Stars</option>
          <option value="1">1 Star</option>
        </select>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border bg-white p-10 text-center">
          Loading reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-xl border bg-white p-10 text-center text-gray-500">
          No reviews found.
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div
              key={review._id}
              className="rounded-xl border bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row">
                <div>
                  <h3 className="font-semibold">
                    {review.productName || "Unknown Product"}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Reviewed by: {review.buyerName || "Unknown Buyer"}
                  </p>

                  <p className="mt-2 text-lg text-yellow-500">
                    {"★".repeat(
                      Math.max(0, Math.min(5, review.rating)),
                    )}
                    <span className="text-gray-300">
                      {"★".repeat(
                        5 - Math.max(0, Math.min(5, review.rating)),
                      )}
                    </span>

                    <span className="ml-2 text-sm text-gray-500">
                      ({review.rating}/5)
                    </span>
                  </p>
                </div>

                <button
                  onClick={() => handleDelete(review._id)}
                  className="h-fit rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                >
                  Delete Review
                </button>
              </div>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                {review.comment}
              </p>

              <p className="mt-3 text-xs text-gray-400">
                {review.createdAt
                  ? new Date(review.createdAt).toLocaleString()
                  : "Date unavailable"}
              </p>
            </div>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button
            disabled={pagination.page <= 1}
            onClick={() =>
              setPagination((previous) => ({
                ...previous,
                page: previous.page - 1,
              }))
            }
            className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-sm text-gray-500">
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <button
            disabled={pagination.page >= pagination.totalPages}
            onClick={() =>
              setPagination((previous) => ({
                ...previous,
                page: previous.page + 1,
              }))
            }
            className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}