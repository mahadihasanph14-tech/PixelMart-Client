"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserRound,
  Store,
  Package,
  ShoppingCart,
  DollarSign,
  Clock,
  TrendingUp,
  Loader2,
  RefreshCw,
  BarChart3,
  Award,
  Layers3,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
} from "recharts";

import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface DashboardData {
  stats: {
    totalUsers: number;
    totalBuyers: number;
    totalSellers: number;
    totalProducts: number;
    approvedProducts: number;
    pendingProducts: number;
    totalOrders: number;
    paidOrders: number;
    pendingApplications: number;
    totalRevenue: number;
  };

  recentUsers: {
    _id?: string;
    name?: string;
    email?: string;
    role?: string;
    createdAt?: string;
  }[];

  recentOrders: {
    _id?: string;
    orderNumber?: string;
    buyerEmail?: string;
    totalAmount?: number;
    paymentStatus?: string;
    orderStatus?: string;
    createdAt?: string;
  }[];

  monthlySales: {
    month: string;
    revenue: number;
    orders: number;
  }[];

  orderStatuses: {
    status: string;
    count: number;
  }[];

  topProducts: {
    _id: string;
    productName: string;
    totalSales: number;
    revenue: number;
  }[];

  categorySales: {
    category: string;
    totalSales: number;
    revenue: number;
  }[];
}

const STATUS_COLORS = [
  "#2563eb",
  "#16a34a",
  "#f59e0b",
  "#dc2626",
  "#8b5cf6",
  "#0891b2",
];

const formatMoney = (value: number) =>
  `$${Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] =
    useState<DashboardData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [token, setToken] = useState("");

  async function loadDashboard(authToken: string) {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/admin/overview`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load dashboard"
        );
      }

      setDashboard(result.dashboard);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function initialize() {
      try {
        const result: any = await authClient.token();
        const authToken = result?.data?.token || "";

        if (!authToken) {
          setError("Please login as Admin.");
          setLoading(false);
          return;
        }

        setToken(authToken);
        await loadDashboard(authToken);
      } catch {
        setError("Unable to verify your login.");
        setLoading(false);
      }
    }

    initialize();
  }, []);

  const stats = dashboard?.stats;

  const cards = [
    {
      title: "Total Users",
      value: stats?.totalUsers ?? 0,
      subtitle: `${stats?.totalBuyers ?? 0} Buyers`,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Sellers",
      value: stats?.totalSellers ?? 0,
      subtitle: "Registered sellers",
      icon: Store,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Total Products",
      value: stats?.totalProducts ?? 0,
      subtitle: `${stats?.approvedProducts ?? 0} Approved`,
      icon: Package,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Total Orders",
      value: stats?.totalOrders ?? 0,
      subtitle: `${stats?.paidOrders ?? 0} Paid orders`,
      icon: ShoppingCart,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Total Revenue",
      value: formatMoney(stats?.totalRevenue ?? 0),
      subtitle: "From paid orders",
      icon: DollarSign,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "Pending Applications",
      value: stats?.pendingApplications ?? 0,
      subtitle: "Seller applications",
      icon: Clock,
      color: "bg-yellow-100 text-yellow-600",
    },
  ];

  if (loading && !dashboard) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2
          className="animate-spin text-blue-600"
          size={35}
        />
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <p className="text-red-700">{error}</p>

        <button
          onClick={() => token && loadDashboard(token)}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Admin Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Welcome back! Here is your PixelMart overview.
          </p>
        </div>

        <button
          onClick={() => token && loadDashboard(token)}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Main Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-slate-900">
                    {card.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${card.color}`}>
                  <Icon size={24} />
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-500">
                {card.subtitle}
              </p>
            </div>
          );
        })}
      </div>

      {/* Additional Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-2 text-slate-500">
            <UserRound size={18} />
            <span className="text-sm">Total Buyers</span>
          </div>

          <p className="mt-2 text-2xl font-bold">
            {stats?.totalBuyers ?? 0}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-2 text-slate-500">
            <Package size={18} />
            <span className="text-sm">Pending Products</span>
          </div>

          <p className="mt-2 text-2xl font-bold">
            {stats?.pendingProducts ?? 0}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-2 text-slate-500">
            <TrendingUp size={18} />
            <span className="text-sm">Paid Orders</span>
          </div>

          <p className="mt-2 text-2xl font-bold">
            {stats?.paidOrders ?? 0}
          </p>
        </div>
      </div>

      {/* Monthly Revenue Chart */}
      <div className="grid gap-6 xl:grid-cols-3">

        <div className="rounded-xl border bg-white p-5 xl:col-span-2">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">
              Revenue Analytics
            </h2>

            <p className="text-sm text-slate-500">
              Monthly revenue and paid orders
            </p>
          </div>

          <div className="h-[320px]">
            {dashboard?.monthlySales?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dashboard.monthlySales}>
                  <defs>
                    <linearGradient
                      id="revenueGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#2563eb"
                        stopOpacity={0.3}
                      />

                      <stop
                        offset="95%"
                        stopColor="#2563eb"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="month" />

                  <YAxis />

                  <Tooltip
                    formatter={(value) => formatMoney(Number(value))}
                  />

                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#2563eb"
                    fill="url(#revenueGradient)"
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No monthly sales data available.
              </div>
            )}
          </div>
        </div>

        {/* Order Status */}
        <div className="rounded-xl border bg-white p-5">
          <h2 className="text-lg font-bold text-slate-900">
            Order Status
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Order status breakdown
          </p>

          <div className="mt-5 h-[280px]">
            {dashboard?.orderStatuses?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dashboard.orderStatuses}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label
                  >
                    {dashboard.orderStatuses.map((item, index) => (
                      <Cell
                        key={item.status}
                        fill={
                          STATUS_COLORS[
                            index % STATUS_COLORS.length
                          ]
                        }
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No order data available.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Products and Category Sales */}
      <div className="grid gap-6 xl:grid-cols-2">

        {/* Top Products */}
        <div className="rounded-xl border bg-white p-5">
          <div className="mb-5 flex items-center gap-2">
            <Award className="text-orange-500" size={22} />

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Top Selling Products
              </h2>

              <p className="text-sm text-slate-500">
                Best performing products
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {dashboard?.topProducts?.length ? (
              dashboard.topProducts.map((product, index) => (
                <div
                  key={product._id}
                  className="flex items-center justify-between gap-3 border-b pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-100 font-bold text-orange-700">
                      {index + 1}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {product.productName}
                      </p>

                      <p className="text-xs text-slate-500">
                        {product.totalSales} units sold
                      </p>
                    </div>
                  </div>

                  <p className="shrink-0 text-sm font-bold text-emerald-600">
                    {formatMoney(product.revenue)}
                  </p>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-slate-400">
                No product sales available.
              </p>
            )}
          </div>
        </div>

        {/* Category Sales */}
        <div className="rounded-xl border bg-white p-5">
          <div className="mb-5 flex items-center gap-2">
            <Layers3 className="text-blue-600" size={22} />

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Category Sales
              </h2>

              <p className="text-sm text-slate-500">
                Revenue by product category
              </p>
            </div>
          </div>

          <div className="h-[300px]">
            {dashboard?.categorySales?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dashboard.categorySales}
                  layout="vertical"
                  margin={{ left: 15, right: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis type="number" />

                  <YAxis
                    type="category"
                    dataKey="category"
                    width={100}
                  />

                  <Tooltip
                    formatter={(value) => formatMoney(Number(value))}
                  />

                  <Bar
                    dataKey="revenue"
                    name="Revenue"
                    fill="#2563eb"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No category sales available.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-xl border bg-white p-5">
        <h2 className="mb-5 text-lg font-bold text-slate-900">
          Recent Orders
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead>
              <tr className="border-b text-xs uppercase text-slate-500">
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>

            <tbody>
              {dashboard?.recentOrders?.map((order, index) => (
                <tr
                  key={order._id || index}
                  className="border-b last:border-0"
                >
                  <td className="px-4 py-4 text-sm font-semibold">
                    {order.orderNumber || order._id}
                  </td>

                  <td className="px-4 py-4 text-sm">
                    {order.buyerEmail || "Customer"}
                  </td>

                  <td className="px-4 py-4 text-sm font-semibold">
                    {formatMoney(order.totalAmount || 0)}
                  </td>

                  <td className="px-4 py-4">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">
                      {order.paymentStatus || "Unknown"}
                    </span>
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-500">
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString()
                      : "-"}
                  </td>
                </tr>
              ))}

              {!dashboard?.recentOrders?.length && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 text-center text-slate-400"
                  >
                    No orders available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Users */}
      <div className="rounded-xl border bg-white p-5">
        <h2 className="mb-5 text-lg font-bold text-slate-900">
          Recent Users
        </h2>

        <div className="space-y-4">
          {dashboard?.recentUsers?.map((user, index) => (
            <div
              key={user._id || index}
              className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 last:border-0 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                  {(user.name || user.email || "U")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {user.name || "Unnamed User"}
                  </p>

                  <p className="text-xs text-slate-500">
                    {user.email}
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">
                {user.role || "Buyer"}
              </span>
            </div>
          ))}

          {!dashboard?.recentUsers?.length && (
            <p className="py-5 text-center text-sm text-slate-400">
              No users available.
            </p>
          )}
        </div>
      </div>

      {/* Analytics Footer */}
      <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <BarChart3 className="shrink-0 text-blue-600" size={22} />

        <p className="text-sm text-blue-800">
          Dashboard analytics are generated from live PixelMart
          database records.
        </p>
      </div>
    </div>
  );
}