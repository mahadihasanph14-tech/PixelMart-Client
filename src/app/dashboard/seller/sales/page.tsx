"use client";

import { useCallback, useEffect, useState } from "react";
import {
  TrendingUp,
  ShoppingBag,
  Package,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type OrderItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

type Order = {
  _id: string;
  orderNumber?: string;
  items: OrderItem[];
  paymentStatus: string;
  createdAt: string;
};

export default function SellerSalesPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSales = useCallback(async () => {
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
          result.message || "Could not load sales."
        );
      }

      setOrders(
        Array.isArray(result.orders) ? result.orders : []
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Sales loading failed."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSales();
  }, [loadSales]);

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "Paid"
  );

  const totalUnits = paidOrders.reduce(
    (total, order) =>
      total +
      order.items.reduce(
        (sum, item) => sum + Number(item.quantity),
        0
      ),
    0
  );

  const productSales = new Map<
    string,
    { name: string; quantity: number; revenue: number }
  >();

  paidOrders.forEach((order) => {
    order.items.forEach((item) => {
      const current = productSales.get(item.productId) || {
        name: item.name,
        quantity: 0,
        revenue: 0,
      };

      current.quantity += Number(item.quantity);
      current.revenue +=
        Number(item.price) * Number(item.quantity);

      productSales.set(item.productId, current);
    });
  });

  const bestSellers = Array.from(productSales.values()).sort(
    (a, b) => b.quantity - a.quantity
  );

  const grossRevenue = paidOrders.reduce(
    (total, order) =>
      total +
      order.items.reduce(
        (sum, item) =>
          sum +
          Number(item.price) * Number(item.quantity),
        0
      ),
    0
  );

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Sales Overview
          </h1>
          <p className="mt-1 pm-muted">
            Track product performance and sales revenue.
          </p>
        </div>

        <button
          onClick={loadSales}
          className="inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3"
          style={{ borderColor: "var(--border)" }}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="pm-card rounded-2xl p-10 text-center pm-muted">
          Loading sales...
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="pm-card rounded-2xl p-5">
              <ShoppingBag className="mb-3 text-blue-500" size={24} />
              <p className="text-sm pm-muted">Paid Orders</p>
              <h2 className="mt-2 text-2xl font-bold">
                {paidOrders.length}
              </h2>
            </div>

            <div className="pm-card rounded-2xl p-5">
              <Package className="mb-3 text-purple-500" size={24} />
              <p className="text-sm pm-muted">Units Sold</p>
              <h2 className="mt-2 text-2xl font-bold">
                {totalUnits}
              </h2>
            </div>

            <div className="pm-card rounded-2xl p-5">
              <TrendingUp className="mb-3 text-green-500" size={24} />
              <p className="text-sm pm-muted">Gross Product Sales</p>
              <h2 className="mt-2 text-2xl font-bold">
                ${grossRevenue.toFixed(2)}
              </h2>
            </div>
          </div>

          <div className="pm-card overflow-hidden rounded-2xl">
            <div
              className="border-b p-5"
              style={{ borderColor: "var(--border)" }}
            >
              <h2 className="font-bold">Best Selling Products</h2>
              <p className="mt-1 text-sm pm-muted">
                Ranked by units sold.
              </p>
            </div>

            {bestSellers.length === 0 ? (
              <div className="p-8 text-center pm-muted">
                No sales data available yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="pm-muted">
                    <tr>
                      <th className="px-5 py-4">Product</th>
                      <th className="px-5 py-4">Units Sold</th>
                      <th className="px-5 py-4">Gross Revenue</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bestSellers.map((product, index) => (
                      <tr
                        key={`${product.name}-${index}`}
                        className="border-t"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <td className="px-5 py-4 font-semibold">
                          {product.name}
                        </td>

                        <td className="px-5 py-4">
                          {product.quantity}
                        </td>

                        <td className="px-5 py-4 font-semibold">
                          ${product.revenue.toFixed(2)}
                        </td>
                      </tr>
                    ))}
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