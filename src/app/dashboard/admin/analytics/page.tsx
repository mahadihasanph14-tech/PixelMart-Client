"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { authClient } from "@/lib/auth-client";
import {
  Users,
  Package,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  RefreshCw,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type DashboardData = {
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
    productName: string;
    totalSales: number;
    revenue: number;
  }[];
  categorySales: {
    category: string;
    totalSales: number;
    revenue: number;
  }[];
  recentOrders: {
    orderNumber?: string;
    buyerEmail?: string;
    totalAmount?: number;
    paymentStatus?: string;
    payment?: { status?: string };
    orderStatus?: string;
    createdAt?: string;
  }[];
  recentUsers: {
    name?: string;
    email?: string;
    role?: string;
    createdAt?: string;
  }[];
};

const statusColors = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#8B5CF6",
  "#EF4444",
];

function formatCurrency(value: number) {
  return `$${Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function AdminAnalyticsPage() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnalytics() {
    try {
      setLoading(true);
      setError("");

      const tokenResult = await authClient.token();
      const token = (
        tokenResult as { data?: { token?: string } }
      )?.data?.token;

      if (!token) {
        throw new Error("Authentication token not found. Please sign in again.");
      }

      const response = await fetch(`${API_URL}/api/admin/overview`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load analytics.");
      }

      setDashboard(result.dashboard);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="p-6 text-center text-[var(--muted)]">
        Loading platform analytics...
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="space-y-4 p-6">
        <p className="text-red-500">
          {error || "Analytics data could not be loaded."}
        </p>
        <button
          onClick={loadAnalytics}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  const stats = dashboard.stats;

  const statCards = [
    {
      label: "Total Revenue",
      value: formatCurrency(stats.totalRevenue),
      detail: "Revenue from paid orders",
      icon: DollarSign,
    },
    {
      label: "Total Sales",
      value: stats.paidOrders.toLocaleString(),
      detail: `${stats.totalOrders} total orders`,
      icon: ShoppingCart,
    },
    {
      label: "Total Users",
      value: stats.totalUsers.toLocaleString(),
      detail: `${stats.totalBuyers} buyers · ${stats.totalSellers} sellers`,
      icon: Users,
    },
    {
      label: "Total Products",
      value: stats.totalProducts.toLocaleString(),
      detail: `${stats.approvedProducts} approved · ${stats.pendingProducts} pending`,
      icon: Package,
    },
  ];

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)]">
            Platform Analytics
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Monitor marketplace performance and business growth.
          </p>
        </div>

        <button
          onClick={loadAnalytics}
          className="flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2 text-sm text-[var(--foreground)] hover:bg-[var(--surface)]"
        >
          <RefreshCw size={16} />
          Refresh Data
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--muted)]">{card.label}</p>
                <Icon size={20} className="text-blue-500" />
              </div>
              <h2 className="mt-3 text-2xl font-bold text-[var(--foreground)]">
                {card.value}
              </h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                {card.detail}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="mb-5 font-semibold text-[var(--foreground)]">
            Monthly Revenue
          </h2>

          <div className="h-72">
            {dashboard.monthlySales.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dashboard.monthlySales}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" stroke="var(--muted)" />
                  <YAxis stroke="var(--muted)" />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#3B82F6"
                    fill="url(#revenueGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-20 text-center text-sm text-[var(--muted)]">
                No monthly sales data available.
              </p>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="mb-5 font-semibold text-[var(--foreground)]">
            Order Status Overview
          </h2>

          <div className="h-72">
            {dashboard.orderStatuses.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dashboard.orderStatuses}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label
                  >
                    {dashboard.orderStatuses.map((item, index) => (
                      <Cell
                        key={item.status}
                        fill={statusColors[index % statusColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-20 text-center text-sm text-[var(--muted)]">
                No order status data available.
              </p>
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="mb-5 font-semibold text-[var(--foreground)]">
            Top Selling Products
          </h2>

          <div className="h-72">
            {dashboard.topProducts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboard.topProducts} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis type="number" stroke="var(--muted)" />
                  <YAxis
                    type="category"
                    dataKey="productName"
                    width={130}
                    stroke="var(--muted)"
                  />
                  <Tooltip />
                  <Bar dataKey="totalSales" name="Units Sold" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-20 text-center text-sm text-[var(--muted)]">
                No product sales data available.
              </p>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="mb-5 font-semibold text-[var(--foreground)]">
            Category Sales
          </h2>

          <div className="h-72">
            {dashboard.categorySales.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboard.categorySales}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis
                    dataKey="category"
                    stroke="var(--muted)"
                    angle={-15}
                    textAnchor="end"
                    height={55}
                  />
                  <YAxis stroke="var(--muted)" />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="revenue" name="Revenue" fill="#8B5CF6" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-20 text-center text-sm text-[var(--muted)]">
                No category sales data available.
              </p>
            )}
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] p-5">
          <h2 className="font-semibold text-[var(--foreground)]">
            Recent Orders
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--background)] text-[var(--muted)]">
              <tr>
                <th className="p-4">Order Number</th>
                <th className="p-4">Buyer</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Order Status</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.recentOrders.map((order, index) => (
                <tr
                  key={order.orderNumber || index}
                  className="border-t border-[var(--border)] text-[var(--foreground)]"
                >
                  <td className="p-4">{order.orderNumber || "—"}</td>
                  <td className="p-4">{order.buyerEmail || "—"}</td>
                  <td className="p-4">
                    {formatCurrency(order.totalAmount || 0)}
                  </td>
                  <td className="p-4">
                    {order.paymentStatus || order.payment?.status || "Pending"}
                  </td>
                  <td className="p-4">{order.orderStatus || "Pending"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {dashboard.recentOrders.length === 0 && (
          <p className="p-6 text-center text-sm text-[var(--muted)]">
            No orders found.
          </p>
        )}
      </section>

      <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] p-5">
          <h2 className="font-semibold text-[var(--foreground)]">
            Recently Registered Users
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--background)] text-[var(--muted)]">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Registered</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.recentUsers.map((user, index) => (
                <tr
                  key={user.email || index}
                  className="border-t border-[var(--border)] text-[var(--foreground)]"
                >
                  <td className="p-4">{user.name || "—"}</td>
                  <td className="p-4">{user.email || "—"}</td>
                  <td className="p-4">{user.role || "—"}</td>
                  <td className="p-4">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {dashboard.recentUsers.length === 0 && (
          <p className="p-6 text-center text-sm text-[var(--muted)]">
            No users found.
          </p>
        )}
      </section>

      <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <TrendingUp size={15} />
        Analytics data is loaded from your live marketplace database.
      </div>
    </div>
  );
}