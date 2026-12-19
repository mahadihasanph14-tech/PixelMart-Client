"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import DashboardSection from "@/components/dashboard/dashboard-section";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type OrderItem = {
  name?: string;
  productName?: string;
  quantity: number;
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

export default function BuyerDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please login again.");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [ordersResponse, wishlistResponse] = await Promise.all([
        fetch(`${API_URL}/api/orders/my`, {
          headers,
          cache: "no-store",
        }),
        fetch(`${API_URL}/api/wishlist`, {
          headers,
          cache: "no-store",
        }),
      ]);

      const ordersResult = await ordersResponse.json();
      const wishlistResult = await wishlistResponse.json();

      if (!ordersResponse.ok) {
        throw new Error(ordersResult.message || "Failed to load orders.");
      }

      if (!wishlistResponse.ok) {
        throw new Error(
          wishlistResult.message || "Failed to load wishlist."
        );
      }

      setOrders(
        Array.isArray(ordersResult.orders) ? ordersResult.orders : []
      );

      setWishlistCount(
        Array.isArray(wishlistResult.products)
          ? wishlistResult.products.length
          : 0
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.orderStatus?.toLowerCase() === "pending"
  ).length;

  const totalSpent = orders
    .filter((order) => order.paymentStatus?.toLowerCase() === "paid")
    .reduce((total, order) => total + Number(order.totalAmount || 0), 0);

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5)
    .map((order) => {
      const productName =
        order.items
          ?.map((item) => item.productName || item.name || "Product")
          .join(", ") || "—";

      return [
        order.orderNumber || order._id.slice(-8),
        productName,
        order.createdAt
          ? new Date(order.createdAt).toLocaleDateString()
          : "—",
        `$${Number(order.totalAmount || 0).toFixed(2)}`,
        order.paymentStatus || "Unknown",
      ];
    });

  return (
    <div className="space-y-6">
      <DashboardSection
        title="Buyer Dashboard"
        description="Welcome to your PixelMart shopping dashboard."
        stats={[
          {
            label: "Total Orders",
            value: loading ? "..." : String(totalOrders),
            detail: "Your complete order history",
          },
          {
            label: "Pending Orders",
            value: loading ? "..." : String(pendingOrders),
            detail: "Orders awaiting completion",
          },
          {
            label: "Wishlist Items",
            value: loading ? "..." : String(wishlistCount),
            detail: "Your saved products",
          },
          {
            label: "Total Spent",
            value: loading ? "..." : `$${totalSpent.toFixed(2)}`,
            detail: "Your successfully paid orders",
          },
        ]}
        actions={[
          { label: "Explore Products", href: "/explore" },
          { label: "My Orders", href: "/dashboard/buyer/orders" },
          { label: "My Wishlist", href: "/dashboard/buyer/wishlist" },
          { label: "My Reviews", href: "/dashboard/buyer/reviews" },
          { label: "My Profile", href: "/dashboard/buyer/profile" },
        ]}
        columns={["Order ID", "Product", "Date", "Amount", "Payment"]}
        rows={loading ? [] : recentOrders}
        emptyMessage={
          loading ? "Loading recent orders..." : "You haven't placed any orders yet."
        }
      />

      <div className="flex justify-end">
        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
        >
          {loading ? "Loading..." : "↻ Refresh Dashboard"}
        </button>
      </div>
    </div>
  );
}