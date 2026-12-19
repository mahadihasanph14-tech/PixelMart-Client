"use client";

import { useCallback, useEffect, useState } from "react";
import { Star, Pencil, Trash2, X, Save, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Review = {
  _id: string;
  productId: string;
  productName: string;
  buyerId: string;
  buyerName: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
};

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [saving, setSaving] = useState(false);

  const getToken = async () => {
    const result = await authClient.token();
    return result.data?.token;
  };

  const loadReviews = useCallback(async () => {
    try {
      const token = await getToken();

      if (!token) {
        toast.error("Please login first.");
        return;
      }

      const response = await fetch(`${API_URL}/api/reviews/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load reviews");
      }

      setReviews(result.reviews || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load reviews"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const startEditing = (review: Review) => {
    setEditingId(review._id);
    setEditRating(review.rating);
    setEditComment(review.comment);
  };

  const saveReview = async (reviewId: string) => {
    if (!editComment.trim()) {
      toast.error("Review comment is required.");
      return;
    }

    try {
      setSaving(true);

      const token = await getToken();

      if (!token) {
        toast.error("Please login first.");
        return;
      }

      const response = await fetch(`${API_URL}/api/reviews/${reviewId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating: editRating,
          comment: editComment,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Review update failed");
      }

      toast.success("Review updated successfully!");
      setEditingId(null);
      loadReviews();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Review update failed"
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteReview = async (reviewId: string) => {
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    try {
      const token = await getToken();

      if (!token) {
        toast.error("Please login first.");
        return;
      }

      const response = await fetch(`${API_URL}/api/reviews/${reviewId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Review deletion failed");
      }

      setReviews((current) =>
        current.filter((review) => review._id !== reviewId)
      );

      toast.success("Review deleted successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Review deletion failed"
      );
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center pm-muted">
        Loading your reviews...
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My Reviews</h1>
          <p className="mt-1 text-sm pm-muted">
            Manage your product ratings and feedback.
          </p>
        </div>

        <Link
          href="/dashboard/buyer"
          className="rounded-lg border px-4 py-2 text-sm font-semibold"
          style={{ borderColor: "var(--border)" }}
        >
          Back to Dashboard
        </Link>
      </div>

      <div className="pm-card rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <MessageSquare className="text-blue-500" size={25} />
          <div>
            <p className="text-sm pm-muted">Total Reviews</p>
            <h2 className="text-2xl font-bold">{reviews.length}</h2>
          </div>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="pm-card rounded-2xl p-10 text-center">
          <MessageSquare size={42} className="mx-auto pm-muted" />
          <h3 className="mt-4 text-lg font-bold">No Reviews Yet</h3>
          <p className="mt-2 text-sm pm-muted">
            Your product reviews will appear here after you submit them.
          </p>
          <Link
            href="/explore"
            className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <article
              key={review._id}
              className="pm-card rounded-2xl p-5"
            >
              {editingId === review._id ? (
                <div className="space-y-4">
                  <h3 className="font-bold">Edit Review</h3>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Rating
                    </label>

                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setEditRating(star)}
                          className="transition hover:scale-110"
                        >
                          <Star
                            size={26}
                            className={
                              star <= editRating
                                ? "fill-amber-400 text-amber-400"
                                : "text-gray-400"
                            }
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    rows={4}
                    value={editComment}
                    onChange={(e) => setEditComment(e.target.value)}
                    className="w-full rounded-lg border bg-transparent px-4 py-3 outline-none focus:border-blue-500"
                    style={{ borderColor: "var(--border)" }}
                    placeholder="Write your review..."
                  />

                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => saveReview(review._id)}
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
                    >
                      <Save size={16} />
                      {saving ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-2 rounded-lg border px-4 py-2"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <X size={16} />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold">
                        {review.productName}
                      </h3>

                      <div className="mt-2 flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={17}
                            className={
                              star <= review.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-gray-400"
                            }
                          />
                        ))}
                      </div>

                      <p className="mt-2 text-xs pm-muted">
                        Reviewed on{" "}
                        {new Date(review.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => startEditing(review)}
                        className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        onClick={() => deleteReview(review._id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-sm font-semibold text-red-500"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </div>

                  <p className="mt-4 whitespace-pre-wrap text-sm leading-7 pm-muted">
                    {review.comment}
                  </p>
                </>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}