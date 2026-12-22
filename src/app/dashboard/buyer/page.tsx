"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import DashboardSection from "@/components/dashboard/dashboard-section";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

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

type MonthlySpending = {
  _id: {
    year: number;
    month: number;
  };
  spending: number;
  orders: number;
};

type CategorySpending = {
  _id: string;
  spending: number;
  items: number;
};

type OrderStatus = {
  _id: string;
  count: number;
};

type BuyerAnalytics = {
  stats?: {
    totalOrders?: number;
    paidOrders?: number;
    pendingOrders?: number;
    cancelledOrders?: number;
    totalSpending?: number;
  };
  monthlySpending?: MonthlySpending[];
  orderStatuses?: OrderStatus[];
  categorySpending?: CategorySpending[];
  recentOrders?: Order[];
};

const STATUS_COLORS = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
];

const formatMoney = (amount: number) =>
  `$${Number(amount || 0).toFixed(2)}`;

function getMonthName(month: number) {
  return new Date(2000, month - 1, 1).toLocaleString("en-US", {
    month: "short",
  });
}

export default function BuyerDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [analytics, setAnalytics] = useState<BuyerAnalytics | null>(null);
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

      const [
        ordersResponse,
        wishlistResponse,
        analyticsResponse,
      ] = await Promise.all([
        fetch(`${API_URL}/api/orders/my`, {
          headers,
          cache: "no-store",
        }),
        fetch(`${API_URL}/api/wishlist`, {
          headers,
          cache: "no-store",
        }),
        fetch(`${API_URL}/api/analytics/buyer`, {
          headers,
          cache: "no-store",
        }),
      ]);

      const ordersResult = await ordersResponse.json();
      const wishlistResult = await wishlistResponse.json();
      const analyticsResult = await analyticsResponse.json();

      if (!ordersResponse.ok) {
        throw new Error(
          ordersResult.message || "Failed to load orders."
        );
      }

      if (!wishlistResponse.ok) {
        throw new Error(
          wishlistResult.message || "Failed to load wishlist."
        );
      }

      if (!analyticsResponse.ok) {
        throw new Error(
          analyticsResult.message || "Failed to load analytics."
        );
      }

      setOrders(
        Array.isArray(ordersResult.orders)
          ? ordersResult.orders
          : []
      );

      setWishlistCount(
        Array.isArray(wishlistResult.products)
          ? wishlistResult.products.length
          : 0
      );

      setAnalytics(
        analyticsResult.success
          ? analyticsResult.analytics || analyticsResult.data || null
          : null
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const totalOrders =
    analytics?.stats?.totalOrders ?? orders.length;

  const pendingOrders =
    analytics?.stats?.pendingOrders ??
    orders.filter(
      (order) => order.orderStatus?.toLowerCase() === "pending"
    ).length;

  const totalSpent =
    analytics?.stats?.totalSpending ??
    orders
      .filter(
        (order) => order.paymentStatus?.toLowerCase() === "paid"
      )
      .reduce(
        (total, order) =>
          total + Number(order.totalAmount || 0),
        0
      );

  const paidOrders = analytics?.stats?.paidOrders ??
    orders.filter(
      (order) => order.paymentStatus?.toLowerCase() === "paid"
    ).length;

  const monthlySpending = (
    analytics?.monthlySpending || []
  ).map((item) => ({
    month: `${getMonthName(item._id.month)} ${item._id.year}`,
    spending: Number(item.spending || 0),
    orders: Number(item.orders || 0),
  }));

  const categorySpending = (
    analytics?.categorySpending || []
  ).map((item) => ({
    category: item._id || "Other",
    spending: Number(item.spending || 0),
    items: Number(item.items || 0),
  }));

  const orderStatuses = (
    analytics?.orderStatuses || []
  ).map((item) => ({
    name: item._id,
    value: Number(item.count || 0),
  }));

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
          ?.map(
            (item) =>
              item.productName || item.name || "Product"
          )
          .join(", ") || "—";

      return [
        order.orderNumber || order._id.slice(-8),
        productName,
        order.createdAt
          ? new Date(order.createdAt).toLocaleDateString()
          : "—",
        formatMoney(order.totalAmount),
        order.paymentStatus || "Unknown",
      ];
    });

  return (
    <div className="space-y-7">
      {/* Main Dashboard */}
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
            value: loading ? "..." : formatMoney(totalSpent),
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
        columns={[
          "Order ID",
          "Product",
          "Date",
          "Amount",
          "Payment",
        ]}
        rows={loading ? [] : recentOrders}
        emptyMessage={
          loading
            ? "Loading recent orders..."
            : "You haven't placed any orders yet."
        }
      />

      {/* Spending Summary */}
      <section>
        <h2 className="mb-4 text-xl font-bold">
          Spending Overview
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="pm-card rounded-2xl p-5">
            <p className="text-sm pm-muted">Total Spending</p>
            <h3 className="mt-2 text-2xl font-bold">
              {loading ? "..." : formatMoney(totalSpent)}
            </h3>
            <p className="mt-1 text-xs pm-muted">
              Total amount from paid orders
            </p>
          </div>

          <div className="pm-card rounded-2xl p-5">
            <p className="text-sm pm-muted">Paid Orders</p>
            <h3 className="mt-2 text-2xl font-bold">
              {loading ? "..." : paidOrders}
            </h3>
            <p className="mt-1 text-xs pm-muted">
              Successfully paid orders
            </p>
          </div>

          <div className="pm-card rounded-2xl p-5">
            <p className="text-sm pm-muted">Cancelled Orders</p>
            <h3 className="mt-2 text-2xl font-bold">
              {loading
                ? "..."
                : analytics?.stats?.cancelledOrders ?? 0}
            </h3>
            <p className="mt-1 text-xs pm-muted">
              Orders cancelled
            </p>
          </div>
        </div>
      </section>

      {/* Monthly Spending */}
      <section className="pm-card rounded-2xl p-5">
        <div className="mb-5">
          <h2 className="text-lg font-bold">
            Monthly Spending Analytics
          </h2>
          <p className="mt-1 text-sm pm-muted">
            Your monthly spending from paid orders
          </p>
        </div>

        {monthlySpending.length === 0 ? (
          <div className="grid h-64 place-items-center pm-muted">
            No spending analytics available yet.
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySpending}>
                <defs>
                  <linearGradient
                    id="buyerSpendingGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#8B5CF6"
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="95%"
                      stopColor="#8B5CF6"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border)"
                />

                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12 }}
                  stroke="var(--muted-foreground)"
                />

                <YAxis
                  tick={{ fontSize: 12 }}
                  stroke="var(--muted-foreground)"
                />

                <Tooltip
                  formatter={(value) => formatMoney(Number(value))}
                />

                <Area
                  type="monotone"
                  dataKey="spending"
                  name="Spending"
                  stroke="#8B5CF6"
                  strokeWidth={3}
                  fill="url(#buyerSpendingGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Category Spending and Order Status */}
      <div className="grid gap-5 xl:grid-cols-2">
        {/* Category Spending */}
        <section className="pm-card rounded-2xl p-5">
          <div className="mb-5">
            <h2 className="text-lg font-bold">
              Category-wise Spending
            </h2>
            <p className="mt-1 text-sm pm-muted">
              Where you spend your money
            </p>
          </div>

          {categorySpending.length === 0 ? (
            <div className="grid h-64 place-items-center pm-muted">
              No category spending data available.
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categorySpending}
                  layout="vertical"
                  margin={{ left: 10, right: 15 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="var(--border)"
                  />

                  <XAxis type="number" />

                  <YAxis
                    type="category"
                    dataKey="category"
                    width={100}
                    tick={{ fontSize: 11 }}
                  />

                  <Tooltip
                    formatter={(value) => [
                      formatMoney(Number(value)),
                      "Spending",
                    ]}
                  />

                  <Bar
                    dataKey="spending"
                    name="Spending"
                    fill="#8B5CF6"
                    radius={[0, 5, 5, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Order Status */}
        <section className="pm-card rounded-2xl p-5">
          <div className="mb-5">
            <h2 className="text-lg font-bold">
              Order Status Overview
            </h2>
            <p className="mt-1 text-sm pm-muted">
              Your order status distribution
            </p>
          </div>

          {orderStatuses.length === 0 ? (
            <div className="grid h-64 place-items-center pm-muted">
              No order status data available.
            </div>
          ) : (
            <>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={orderStatuses}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={48}
                      paddingAngle={3}
                    >
                      {orderStatuses.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={
                            STATUS_COLORS[
                              index % STATUS_COLORS.length
                            ]
                          }
                        />
                      ))}
                    </Pie>

                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                {orderStatuses.map((item, index) => (
                  <div
                    key={item.name}
                    className="flex items-center gap-2 text-xs"
                  >
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor:
                          STATUS_COLORS[
                            index % STATUS_COLORS.length
                          ],
                      }}
                    />
                    <span>
                      {item.name}: {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Refresh */}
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