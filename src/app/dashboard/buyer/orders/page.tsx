"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Star, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import DashboardSection from "@/components/dashboard/dashboard-section";

type OrderItem = {
  productId: string;
  name: string;
  image: string;
  quantity: number;
  price: number;
  sellerId: string;
  status?: string;
};

type Order = {
  _id: string;
  orderNumber?: string;
  items?: OrderItem[];
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
};

type ReviewTarget = {
  productId: string;
  productName: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function BuyerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const [reviewTarget, setReviewTarget] = useState<ReviewTarget | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please login again.");
        return;
      }

      const response = await fetch(`${API_URL}/api/orders/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load orders.");
      }

      setOrders(Array.isArray(result.orders) ? result.orders : []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const getStatusClass = (status: string) => {
    switch (status?.toLowerCase()) {
      case "paid":
      case "completed":
      case "delivered":
        return "bg-green-100 text-green-700";
      case "pending":
      case "processing":
        return "bg-yellow-100 text-yellow-700";
      case "shipped":
        return "bg-blue-100 text-blue-700";
      case "cancelled":
      case "failed":
      case "refunded":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const openReviewForm = (item: OrderItem) => {
    if (!item.productId) {
      toast.error("Product information is unavailable.");
      return;
    }

    setReviewTarget({
      productId: item.productId,
      productName: item.name || "Product",
    });
    setRating(5);
    setComment("");
  };

  const submitReview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!reviewTarget) return;

    if (!comment.trim()) {
      toast.error("Please write your review.");
      return;
    }

    try {
      setSubmitting(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please login again.");
        return;
      }

      const response = await fetch(`${API_URL}/api/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: reviewTarget.productId,
          rating,
          comment: comment.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to submit review.");
      }

      toast.success("Review submitted successfully!");
      setReviewTarget(null);
      setRating(5);
      setComment("");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const totalSpent = orders
    .filter((order) => order.paymentStatus?.toLowerCase() === "paid")
    .reduce((total, order) => total + order.totalAmount, 0);

  const pendingOrders = orders.filter(
    (order) => order.orderStatus?.toLowerCase() === "pending"
  ).length;

  const completedOrders = orders.filter((order) =>
    ["completed", "delivered"].includes(order.orderStatus?.toLowerCase())
  ).length;

  const recentOrderRows = orders.slice(0, 5).map((order) => {
    const items = order.items || [];

    const quantity = items.reduce(
      (total, item) => total + (item.quantity || 0),
      0
    );

    return [
      order.orderNumber || order._id.slice(-8),
      items.map((item) => item.name).join(", ") || "—",
      quantity,
      `$${Number(order.totalAmount || 0).toFixed(2)}`,
      order.paymentStatus || "Unknown",
      order.orderStatus || "Unknown",
      order.createdAt
        ? new Date(order.createdAt).toLocaleDateString()
        : "—",
    ];
  });

  return (
    <div className="space-y-6">
      <DashboardSection
        title="My Orders"
        description="View and track all your marketplace purchases."
        stats={[
          {
            label: "Total Orders",
            value: loading ? "..." : String(orders.length),
            detail: "All your purchases",
          },
          {
            label: "Total Spent",
            value: loading ? "..." : `$${totalSpent.toFixed(2)}`,
            detail: "Successfully paid orders",
          },
          {
            label: "Pending",
            value: loading ? "..." : String(pendingOrders),
            detail: "Orders in progress",
          },
          {
            label: "Completed",
            value: loading ? "..." : String(completedOrders),
            detail: "Completed orders",
          },
        ]}
        columns={[
          "Order ID",
          "Products",
          "Quantity",
          "Total",
          "Payment",
          "Status",
          "Date",
        ]}
        rows={recentOrderRows}
        emptyMessage={loading ? "Loading orders..." : "No orders found."}
      />

      <div className="rounded-xl border bg-card p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Purchase History</h2>
            <p className="text-sm text-muted-foreground">
              Track your order and individual product delivery statuses.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
          >
            {loading ? "Loading..." : "↻ Refresh"}
          </button>
        </div>

        {loading ? (
          <p className="py-10 text-center text-muted-foreground">
            Loading your orders...
          </p>
        ) : orders.length === 0 ? (
          <div className="py-12 text-center">
            <p className="mb-3 text-muted-foreground">
              You haven't purchased anything yet.
            </p>
            <Link
              href="/explore"
              className="inline-block rounded-lg bg-primary px-5 py-2 text-sm text-primary-foreground"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="px-3 py-3">Order ID</th>
                  <th className="px-3 py-3">Products & Status</th>
                  <th className="px-3 py-3">Quantity</th>
                  <th className="px-3 py-3">Total</th>
                  <th className="px-3 py-3">Payment</th>
                  <th className="px-3 py-3">Overall Status</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Review</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => {
                  const items = order.items || [];

                  const quantity = items.reduce(
                    (total, item) => total + (item.quantity || 0),
                    0
                  );

                  const isPaid =
                    order.paymentStatus?.toLowerCase() === "paid";

                  return (
                    <tr key={order._id} className="border-b last:border-0">
                      <td className="px-3 py-4 font-medium">
                        {order.orderNumber || order._id.slice(-8)}
                      </td>

                      <td className="min-w-[240px] px-3 py-4">
                        <div className="space-y-3">
                          {items.map((item, index) => (
                            <div
                              key={`${item.productId || item.name}-${index}`}
                              className="space-y-1"
                            >
                              <p className="font-medium">
                                {item.name || "Product"} × {item.quantity}
                              </p>

                              <span
                                className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClass(
                                  item.status || "Pending"
                                )}`}
                              >
                                {item.status || "Pending"}
                              </span>
                            </div>
                          ))}
                        </div>
                      </td>

                      <td className="px-3 py-4">{quantity}</td>

                      <td className="px-3 py-4 font-semibold">
                        ${Number(order.totalAmount || 0).toFixed(2)}
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClass(
                            order.paymentStatus
                          )}`}
                        >
                          {order.paymentStatus || "Unknown"}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClass(
                            order.orderStatus
                          )}`}
                        >
                          {order.orderStatus || "Unknown"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-3 py-4">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString()
                          : "—"}
                      </td>

                      <td className="px-3 py-4">
                        {isPaid ? (
                          <div className="flex flex-col gap-2">
                            {items.map((item, index) => (
                              <button
                                key={`${item.productId || item.name}-${index}`}
                                onClick={() => openReviewForm(item)}
                                disabled={!item.productId}
                                className="whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <span className="inline-flex items-center gap-1">
                                  <Star size={13} />
                                  Write Review
                                </span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Available after payment
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Write a Review</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {reviewTarget.productName}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                disabled={submitting}
                className="rounded-lg p-2 hover:bg-muted"
                aria-label="Close review form"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={submitReview} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Your Rating
                </label>

                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      className="rounded-md p-1"
                      aria-label={`Rate ${value} out of 5`}
                    >
                      <Star
                        size={25}
                        className={
                          value <= rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-muted-foreground"
                        }
                      />
                    </button>
                  ))}
                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  {rating} out of 5 stars
                </p>
              </div>

              <div>
                <label
                  htmlFor="review-comment"
                  className="mb-2 block text-sm font-medium"
                >
                  Your Review
                </label>

                <textarea
                  id="review-comment"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Share your experience with this product..."
                  rows={5}
                  maxLength={1000}
                  required
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />

                <p className="mt-1 text-right text-xs text-muted-foreground">
                  {comment.length}/1000
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  disabled={submitting}
                  className="rounded-lg border px-4 py-2 text-sm hover:bg-muted"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting || !comment.trim()}
                  className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}