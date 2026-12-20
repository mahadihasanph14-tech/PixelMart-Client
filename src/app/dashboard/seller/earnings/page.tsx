"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DollarSign,
  TrendingUp,
  Wallet,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const COMMISSION_RATE = 0.10;

type OrderItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  sellerId: string;
};

type Order = {
  _id: string;
  orderNumber?: string;
  items: OrderItem[];
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
};

export default function SellerEarningsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEarnings = useCallback(async () => {
    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please login again.");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/orders/seller`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load earnings."
        );
      }

      setOrders(
        Array.isArray(result.orders) ? result.orders : []
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Earnings loading failed."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEarnings();
  }, [loadEarnings]);

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "Paid"
  );

  const grossSales = paidOrders.reduce((total, order) => {
    const sellerTotal = order.items.reduce(
      (sum, item) =>
        sum + Number(item.price) * Number(item.quantity),
      0
    );

    return total + sellerTotal;
  }, 0);

  const platformCommission = grossSales * COMMISSION_RATE;
  const netEarnings = grossSales - platformCommission;

  const stats = [
    {
      title: "Gross Sales",
      value: grossSales,
      icon: TrendingUp,
      color: "text-blue-500",
    },
    {
      title: "Platform Commission (10%)",
      value: platformCommission,
      icon: DollarSign,
      color: "text-orange-500",
    },
    {
      title: "Your Net Earnings (90%)",
      value: netEarnings,
      icon: Wallet,
      color: "text-green-500",
    },
  ];

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            My Earnings
          </h1>
          <p className="mt-1 pm-muted">
            Track your sales, commission and net income.
          </p>
        </div>

        <button
          onClick={loadEarnings}
          className="inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3"
          style={{ borderColor: "var(--border)" }}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="pm-card rounded-2xl p-10 text-center pm-muted">
          Loading earnings...
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="pm-card rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm pm-muted">
                      {stat.title}
                    </p>
                    <Icon size={23} className={stat.color} />
                  </div>

                  <h2 className="mt-4 text-3xl font-bold">
                    ${stat.value.toFixed(2)}
                  </h2>
                </div>
              );
            })}
          </div>

          <div className="pm-card rounded-2xl p-6">
            <h2 className="text-lg font-bold">
              Earnings Breakdown
            </h2>

            <div className="mt-6 space-y-5">
              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span>Seller Earnings</span>
                  <strong>90%</strong>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-gray-500/20">
                  <div
                    className="h-full rounded-full bg-green-500"
                    style={{ width: "90%" }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span>Platform Commission</span>
                  <strong>10%</strong>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-gray-500/20">
                  <div
                    className="h-full rounded-full bg-orange-500"
                    style={{ width: "10%" }}
                  />
                </div>
              </div>
            </div>

            <div
              className="mt-6 rounded-xl border p-4 text-sm pm-muted"
              style={{ borderColor: "var(--border)" }}
            >
              Only successfully paid orders are included in this
              calculation. Seller receives 90% of product sales;
              PixelMart retains 10% as platform commission.
            </div>
          </div>

          <div className="pm-card overflow-hidden rounded-2xl">
            <div className="border-b p-5"
              style={{ borderColor: "var(--border)" }}
            >
              <h2 className="font-bold">Paid Order Earnings</h2>
              <p className="mt-1 text-sm pm-muted">
                Earnings from completed payments.
              </p>
            </div>

            {paidOrders.length === 0 ? (
              <div className="p-8 text-center pm-muted">
                No paid orders yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="pm-muted">
                    <tr>
                      <th className="px-5 py-4">Order</th>
                      <th className="px-5 py-4">Date</th>
                      <th className="px-5 py-4">Gross Sales</th>
                      <th className="px-5 py-4">Commission</th>
                      <th className="px-5 py-4">Net Earnings</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paidOrders.map((order) => {
                      const gross = order.items.reduce(
                        (sum, item) =>
                          sum +
                          Number(item.price) *
                            Number(item.quantity),
                        0
                      );

                      const commission = gross * COMMISSION_RATE;
                      const net = gross - commission;

                      return (
                        <tr
                          key={order._id}
                          className="border-t"
                          style={{ borderColor: "var(--border)" }}
                        >
                          <td className="px-5 py-4 font-semibold">
                            {order.orderNumber ||
                              order._id.slice(-8)}
                          </td>

                          <td className="px-5 py-4 pm-muted">
                            {new Date(
                              order.createdAt
                            ).toLocaleDateString()}
                          </td>

                          <td className="px-5 py-4">
                            ${gross.toFixed(2)}
                          </td>

                          <td className="px-5 py-4 text-orange-500">
                            ${commission.toFixed(2)}
                          </td>

                          <td className="px-5 py-4 font-bold text-green-500">
                            ${net.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}