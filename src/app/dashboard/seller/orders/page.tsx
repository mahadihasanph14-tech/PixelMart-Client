"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ShoppingBag,
  RefreshCw,
  Search,
  Package,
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
  sellerId: string;
  status?: string;
};

type Order = {
  _id: string;
  orderNumber?: string;
  buyerEmail: string;
  items: OrderItem[];
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
};

const statuses = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please login again.");
        return;
      }

      const response = await fetch(`${API_URL}/api/orders/seller`, {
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
        error instanceof Error
          ? error.message
          : "Could not load orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  function getSellerStatus(order: Order) {
    const itemStatuses = [
      ...new Set(order.items.map((item) => item.status || "Pending")),
    ];

    return itemStatuses.length === 1 ? itemStatuses[0] : "Mixed";
  }

  async function updateStatus(orderId: string, status: string) {
    try {
      setUpdatingId(orderId);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please login again.");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Status update failed.");
      }

      setOrders((previous) =>
        previous.map((order) =>
          order._id === orderId
            ? {
                ...order,
                items: order.items.map((item) => ({
                  ...item,
                  status,
                })),
              }
            : order
        )
      );

      toast.success("Your product order status updated.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Status update failed."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const getSellerAmount = (order: Order) =>
    order.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

  const totalSales = orders
    .filter((order) => order.paymentStatus === "Paid")
    .reduce((total, order) => total + getSellerAmount(order), 0);

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      (order.orderNumber || order._id)
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (order.buyerEmail || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      order.items.some((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
      );

    const sellerStatus = getSellerStatus(order);

    const matchesFilter =
      filter === "All" ||
      sellerStatus === filter ||
      (filter === "Mixed" && sellerStatus === "Mixed");

    return matchesSearch && matchesFilter;
  });

  const paidCount = orders.filter(
    (order) => order.paymentStatus === "Paid"
  ).length;

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">
          Customer Orders
        </h1>
        <p className="mt-1 pm-muted">
          View customer purchases and manage your product orders.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="pm-card rounded-2xl p-5">
          <ShoppingBag className="mb-3 text-blue-500" size={24} />
          <p className="text-sm pm-muted">Total Orders</p>
          <h2 className="mt-1 text-2xl font-bold">{orders.length}</h2>
        </div>

        <div className="pm-card rounded-2xl p-5">
          <Package className="mb-3 text-green-500" size={24} />
          <p className="text-sm pm-muted">Paid Orders</p>
          <h2 className="mt-1 text-2xl font-bold">{paidCount}</h2>
        </div>

        <div className="pm-card rounded-2xl p-5">
          <ShoppingBag className="mb-3 text-amber-500" size={24} />
          <p className="text-sm pm-muted">Your Paid Sales</p>
          <h2 className="mt-1 text-2xl font-bold">
            ${totalSales.toFixed(2)}
          </h2>
        </div>
      </div>

      <div className="pm-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 pm-muted"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order, product or buyer email..."
            className="w-full rounded-xl border bg-transparent py-3 pl-10 pr-4 outline-none"
            style={{ borderColor: "var(--border)" }}
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border bg-transparent px-4 py-3 outline-none"
          style={{ borderColor: "var(--border)" }}
        >
          <option value="All">All Status</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
          <option value="Mixed">Mixed</option>
        </select>

        <button
          onClick={loadOrders}
          className="inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3"
          style={{ borderColor: "var(--border)" }}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="pm-card overflow-hidden rounded-2xl">
        {loading ? (
          <div className="p-10 text-center pm-muted">
            Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-10 text-center pm-muted">
            No orders found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="pm-muted">
                <tr>
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Buyer</th>
                  <th className="px-5 py-4">Your Products</th>
                  <th className="px-5 py-4">Your Amount</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Your Status</th>
                  <th className="px-5 py-4">Update</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => {
                  const sellerStatus = getSellerStatus(order);

                  return (
                    <tr
                      key={order._id}
                      className="border-t align-top"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <td className="px-5 py-4 font-semibold">
                        {order.orderNumber || order._id.slice(-8)}
                        <p className="mt-1 text-xs pm-muted">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </td>

                      <td className="px-5 py-4">{order.buyerEmail}</td>

                      <td className="min-w-[180px] px-5 py-4">
                        {order.items.map((item, index) => (
                          <div
                            key={`${item.productId}-${index}`}
                            className="mb-2"
                          >
                            <p>
                              {item.name} × {item.quantity}
                            </p>
                            <p className="text-xs pm-muted">
                              Status: {item.status || "Pending"}
                            </p>
                          </div>
                        ))}
                      </td>

                      <td className="px-5 py-4 font-semibold">
                        ${getSellerAmount(order).toFixed(2)}
                      </td>

                      <td className="px-5 py-4">
                        {order.paymentStatus}
                      </td>

                      <td className="px-5 py-4">
                        {sellerStatus}
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={sellerStatus === "Mixed" ? "" : sellerStatus}
                          disabled={
                            updatingId === order._id ||
                            order.paymentStatus !== "Paid"
                          }
                          onChange={(e) =>
                            updateStatus(order._id, e.target.value)
                          }
                          className="min-w-[130px] rounded-lg border bg-transparent p-2 disabled:opacity-50"
                          style={{ borderColor: "var(--border)" }}
                        >
                          {sellerStatus === "Mixed" && (
                            <option value="" disabled>
                              Mixed statuses
                            </option>
                          )}

                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        {order.paymentStatus !== "Paid" && (
                          <p className="mt-1 text-xs pm-muted">
                            Awaiting payment
                          </p>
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
    </div>
  );
}