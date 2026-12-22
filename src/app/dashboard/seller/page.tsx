"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  Plus,
  ArrowUpRight,
  Clock,
  CheckCircle,
  AlertCircle,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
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

type Product = {
  _id: string;
  name: string;
  price: number;
  status: "Pending" | "Approved" | "Rejected";
  totalSales?: number;
};

type Order = {
  _id: string;
  orderNumber?: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  items?: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    sellerId: string;
  }[];
};

type MonthlySale = {
  _id: {
    year: number;
    month: number;
  };
  revenue: number;
  unitsSold: number;
  orders: number;
};

type TopProduct = {
  _id: string;
  productName: string;
  totalSales: number;
  revenue: number;
};

type OrderStatus = {
  _id: string;
  count: number;
};

type AnalyticsStats = {
  totalProducts?: number;
  approvedProducts?: number;
  pendingProducts?: number;
  totalOrders?: number;
  paidOrders?: number;
  grossRevenue?: number;
  unitsSold?: number;
  commissionRate?: number;
  commissionAmount?: number;
  estimatedEarnings?: number;
};

type AnalyticsData = {
  stats: AnalyticsStats;
  monthlySales: MonthlySale[];
  topProducts: TopProduct[];
  orderStatuses: OrderStatus[];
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

const monthName = (month: number) =>
  new Date(2000, month - 1, 1).toLocaleString("en-US", {
    month: "short",
  });

export default function SellerDashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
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

      const [productResponse, orderResponse, analyticsResponse] =
        await Promise.all([
          fetch(`${API_URL}/api/products/seller`, {
            headers,
            cache: "no-store",
          }),
          fetch(`${API_URL}/api/orders/seller`, {
            headers,
            cache: "no-store",
          }),
          fetch(`${API_URL}/api/analytics/seller`, {
            headers,
            cache: "no-store",
          }),
        ]);

      const productResult = await productResponse.json();
      const orderResult = await orderResponse.json();
      const analyticsResult = await analyticsResponse.json();

      if (!productResponse.ok) {
        throw new Error(
          productResult.message || "Could not load products."
        );
      }

      if (!orderResponse.ok) {
        throw new Error(
          orderResult.message || "Could not load orders."
        );
      }

      if (!analyticsResponse.ok) {
        throw new Error(
          analyticsResult.message || "Could not load analytics."
        );
      }

      setProducts(
        Array.isArray(productResult.items)
          ? productResult.items
          : Array.isArray(productResult.products)
            ? productResult.products
            : []
      );

      setOrders(
        Array.isArray(orderResult.orders)
          ? orderResult.orders
          : []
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
          : "Dashboard loading failed."
      );
    } finally {
      setLoading(false);
    }
  }

  const totalProducts = products.length;

  const approvedProducts = products.filter(
    (product) => product.status === "Approved"
  ).length;

  const pendingProducts = products.filter(
    (product) => product.status === "Pending"
  ).length;

  const rejectedProducts = products.filter(
    (product) => product.status === "Rejected"
  ).length;

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "Paid"
  );

  const totalOrders = orders.length;

  const totalSales = products.reduce(
    (total, product) => total + Number(product.totalSales || 0),
    0
  );

  const analyticsStats = analytics?.stats;

  const grossRevenue = Number(
    analyticsStats?.grossRevenue || 0
  );

  const commissionAmount = Number(
    analyticsStats?.commissionAmount ??
      grossRevenue * 0.1
  );

  const estimatedEarnings = Number(
    analyticsStats?.estimatedEarnings ??
      grossRevenue - commissionAmount
  );

  const commissionRate = Number(
    analyticsStats?.commissionRate ?? 10
  );

  const unitsSold = Number(
    analyticsStats?.unitsSold ?? totalSales
  );

  const monthlySales = (analytics?.monthlySales || []).map(
    (item) => ({
      month: `${monthName(item._id.month)} ${item._id.year}`,
      revenue: Number(item.revenue || 0),
      unitsSold: Number(item.unitsSold || 0),
      orders: Number(item.orders || 0),
    })
  );

  const topProducts = analytics?.topProducts || [];

  const orderStatuses = (analytics?.orderStatuses || []).map(
    (item) => ({
      name: item._id,
      value: Number(item.count || 0),
    })
  );

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const stats = [
    {
      title: "Total Products",
      value: totalProducts,
      icon: Package,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      title: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
    },
    {
      title: "Gross Revenue",
      value: formatMoney(grossRevenue),
      icon: DollarSign,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      title: "Products Sold",
      value: unitsSold,
      icon: TrendingUp,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
    },
  ];

  if (loading) {
    return (
      <div className="p-6">
        <p className="pm-muted">Loading seller dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-7 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Seller Dashboard
          </h1>
          <p className="mt-1 pm-muted">
            Manage your products, orders and earnings.
          </p>
        </div>

        <Link
          href="/dashboard/seller/products/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Add New Product
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.title} className="pm-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm pm-muted">{stat.title}</p>
                  <h2 className="mt-2 text-2xl font-bold">
                    {stat.value}
                  </h2>
                </div>

                <div
                  className={`grid h-12 w-12 place-items-center rounded-xl ${stat.bg} ${stat.color}`}
                >
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Earnings Overview */}
      <section>
        <h2 className="mb-4 text-xl font-bold">
          Earnings Overview
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="pm-card rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <DollarSign className="text-green-500" size={22} />
              <span className="font-medium">Gross Revenue</span>
            </div>
            <p className="mt-3 text-2xl font-bold">
              {formatMoney(grossRevenue)}
            </p>
            <p className="mt-1 text-xs pm-muted">
              Total paid product sales
            </p>
          </div>

          <div className="pm-card rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-amber-500" size={22} />
              <span className="font-medium">
                Platform Commission
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold">
              {formatMoney(commissionAmount)}
            </p>
            <p className="mt-1 text-xs pm-muted">
              {commissionRate}% platform commission
            </p>
          </div>

          <div className="pm-card rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <Wallet className="text-blue-500" size={22} />
              <span className="font-medium">
                Estimated Earnings
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold">
              {formatMoney(estimatedEarnings)}
            </p>
            <p className="mt-1 text-xs pm-muted">
              Revenue after platform commission
            </p>
          </div>
        </div>
      </section>

      {/* Monthly Sales Chart */}
      <section className="pm-card rounded-2xl p-5">
        <div className="mb-5">
          <h2 className="text-lg font-bold">
            Monthly Sales Analytics
          </h2>
          <p className="mt-1 text-sm pm-muted">
            Your monthly paid sales revenue
          </p>
        </div>

        {monthlySales.length === 0 ? (
          <div className="grid h-64 place-items-center pm-muted">
            No sales analytics available yet.
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySales}>
                <defs>
                  <linearGradient
                    id="sellerRevenueGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#3B82F6"
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="95%"
                      stopColor="#3B82F6"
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
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#3B82F6"
                  strokeWidth={3}
                  fill="url(#sellerRevenueGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Product and Order Analytics */}
      <div className="grid gap-5 xl:grid-cols-2">
        {/* Top Products */}
        <section className="pm-card rounded-2xl p-5">
          <div className="mb-5">
            <h2 className="text-lg font-bold">
              Top Selling Products
            </h2>
            <p className="mt-1 text-sm pm-muted">
              Your best performing products
            </p>
          </div>

          {topProducts.length === 0 ? (
            <div className="grid h-56 place-items-center pm-muted">
              No product sales available yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topProducts}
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
                    dataKey="productName"
                    width={110}
                    tick={{ fontSize: 11 }}
                  />

                  <Tooltip
                    formatter={(value) => [
                      Number(value),
                      "Units Sold",
                    ]}
                  />

                  <Bar
                    dataKey="totalSales"
                    name="Units Sold"
                    fill="#10B981"
                    radius={[0, 5, 5, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {topProducts.length > 0 && (
            <div className="mt-4 space-y-3">
              {topProducts.slice(0, 5).map((product) => (
                <div
                  key={product._id}
                  className="flex items-center justify-between gap-3 border-t pt-3"
                  style={{ borderColor: "var(--border)" }}
                >
                  <span className="truncate text-sm font-medium">
                    {product.productName}
                  </span>
                  <span className="shrink-0 text-sm font-semibold text-green-500">
                    {formatMoney(product.revenue)}
                  </span>
                </div>
              ))}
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
              Distribution of your customer orders
            </p>
          </div>

          {orderStatuses.length === 0 ? (
            <div className="grid h-56 place-items-center pm-muted">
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

      {/* Product Status */}
      <section>
        <h2 className="mb-4 text-xl font-bold">
          Product Status
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="pm-card rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <CheckCircle className="text-green-500" size={22} />
              <span className="font-medium">Approved</span>
            </div>
            <p className="mt-3 text-3xl font-bold">
              {approvedProducts}
            </p>
          </div>

          <div className="pm-card rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <Clock className="text-amber-500" size={22} />
              <span className="font-medium">Pending Review</span>
            </div>
            <p className="mt-3 text-3xl font-bold">
              {pendingProducts}
            </p>
          </div>

          <div className="pm-card rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <AlertCircle className="text-red-500" size={22} />
              <span className="font-medium">Rejected</span>
            </div>
            <p className="mt-3 text-3xl font-bold">
              {rejectedProducts}
            </p>
          </div>
        </div>
      </section>

      {/* Recent Orders */}
      <section className="pm-card overflow-hidden rounded-2xl">
        <div
          className="flex items-center justify-between border-b p-5"
          style={{ borderColor: "var(--border)" }}
        >
          <div>
            <h2 className="text-lg font-bold">Recent Orders</h2>
            <p className="mt-1 text-sm pm-muted">
              Your latest customer orders
            </p>
          </div>

          <Link
            href="/dashboard/seller/orders"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-500"
          >
            View All <ArrowUpRight size={16} />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-8 text-center pm-muted">
            No orders yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="pm-muted">
                <tr>
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-t"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <td className="px-5 py-4 font-semibold">
                      {order.orderNumber || order._id.slice(-8)}
                    </td>

                    <td className="px-5 py-4 pm-muted">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4 font-semibold">
                      {formatMoney(order.totalAmount)}
                    </td>

                    <td className="px-5 py-4">
                      {order.paymentStatus}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-500">
                        {order.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-4 text-xl font-bold">Quick Actions</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/dashboard/seller/products"
            className="pm-card flex items-center justify-between rounded-2xl p-5 transition hover:-translate-y-1"
          >
            <div>
              <h3 className="font-bold">Manage Products</h3>
              <p className="mt-1 text-sm pm-muted">
                View and manage your listings.
              </p>
            </div>
            <Package className="text-blue-500" size={25} />
          </Link>

          <Link
            href="/dashboard/seller/orders"
            className="pm-card flex items-center justify-between rounded-2xl p-5 transition hover:-translate-y-1"
          >
            <div>
              <h3 className="font-bold">Manage Orders</h3>
              <p className="mt-1 text-sm pm-muted">
                Track customer orders.
              </p>
            </div>
            <ShoppingBag className="text-purple-500" size={25} />
          </Link>
        </div>
      </section>
    </div>
  );
}