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
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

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

export default function SellerDashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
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

      const [productResponse, orderResponse] = await Promise.all([
        fetch(`${API_URL}/api/products/seller`, {
          headers,
          cache: "no-store",
        }),
        fetch(`${API_URL}/api/orders/seller`, {
          headers,
          cache: "no-store",
        }),
      ]);

      const productResult = await productResponse.json();
      const orderResult = await orderResponse.json();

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

  const totalEarnings = paidOrders.reduce(
    (total, order) => total + Number(order.totalAmount || 0),
    0
  );

  const totalSales = products.reduce(
    (total, product) => total + Number(product.totalSales || 0),
    0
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
      title: "Total Earnings",
      value: `$${totalEarnings.toFixed(2)}`,
      icon: DollarSign,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      title: "Products Sold",
      value: totalSales,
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
        <div className="flex items-center justify-between border-b p-5"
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
                      ${Number(order.totalAmount || 0).toFixed(2)}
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