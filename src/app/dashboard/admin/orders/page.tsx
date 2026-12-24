"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface OrderItem {
  productId?: string;
  productName?: string;
  name?: string;
  sellerId?: string;
  price: number;
  quantity: number;
  status?: string;
}

interface Order {
  _id: string;
  orderNumber?: string;
  buyerEmail?: string;
  buyerName?: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  items?: OrderItem[];
  createdAt?: string;
}

const statuses = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [paymentStatus, setPaymentStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [updating, setUpdating] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const getOrders = useCallback(async () => {
    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please login again.");
      }

      const params = new URLSearchParams({
        search,
        status,
        paymentStatus,
        page: String(page),
        limit: "10",
      });

      const response = await fetch(
        `${API_URL}/api/admin/orders?${params}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load orders");
      }

      setOrders(Array.isArray(result.orders) ? result.orders : []);
      setTotalPages(result.pagination?.totalPages || 1);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [search, status, paymentStatus, page]);

  useEffect(() => {
    const timer = setTimeout(getOrders, 300);
    return () => clearTimeout(timer);
  }, [getOrders]);

  async function updateStatus(order: Order, newStatus: string) {
    if (!window.confirm(`Change all order item statuses to ${newStatus}?`)) {
      return;
    }

    try {
      setUpdating(order._id);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `${API_URL}/api/admin/orders/${order._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Status update failed");
      }

      setSelectedOrder(null);
      await getOrders();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Status update failed");
    } finally {
      setUpdating("");
    }
  }

  const getStatusClass = (value: string) => {
    switch (value?.toLowerCase()) {
      case "paid":
      case "completed":
      case "delivered":
        return "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300";
      case "pending":
      case "processing":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300";
      case "shipped":
        return "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300";
      case "cancelled":
      case "failed":
      case "refunded":
        return "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const inputClass =
    "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Order Management
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Monitor and manage all marketplace orders.
        </p>
      </div>

      <div className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 md:grid-cols-3">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search order number or buyer email..."
          className={`${inputClass} md:col-span-1`}
        />

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className={inputClass}
        >
          <option value="All">All Order Statuses</option>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={paymentStatus}
          onChange={(e) => {
            setPaymentStatus(e.target.value);
            setPage(1);
          }}
          className={inputClass}
        >
          <option value="All">All Payment Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
          <option value="Refunded">Refunded</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            All Orders
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No orders found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Buyer</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3">Overall Status</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">
                      {order.orderNumber || order._id.slice(-8)}
                    </td>

                    <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                      {order.buyerEmail || order.buyerName || "Unknown"}
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">
                      ${Number(order.totalAmount || 0).toFixed(2)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${getStatusClass(
                          order.paymentStatus
                        )}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${getStatusClass(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-500">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-gray-200 px-5 py-4 dark:border-gray-800">
          <p className="text-sm text-gray-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40 dark:border-gray-700"
            >
              Previous
            </button>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40 dark:border-gray-700"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Order Details
              </h2>

              <button
                onClick={() => setSelectedOrder(null)}
                className="text-xl text-gray-500"
              >
                ×
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500">Order Number</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {selectedOrder.orderNumber || selectedOrder._id}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Buyer</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {selectedOrder.buyerEmail || "Unknown"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Payment Status</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {selectedOrder.paymentStatus}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Overall Order Status</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {selectedOrder.orderStatus}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Total Amount</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  ${Number(selectedOrder.totalAmount || 0).toFixed(2)}
                </p>
              </div>
            </div>

            <h3 className="mt-6 font-semibold text-gray-900 dark:text-white">
              Order Items
            </h3>

            <div className="mt-3 space-y-3">
              {selectedOrder.items?.map((item, index) => (
                <div
                  key={item.productId || index}
                  className="flex items-center justify-between gap-4 rounded-lg bg-gray-50 p-3 dark:bg-gray-800"
                >
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {item.productName || item.name || "Product"}
                    </p>

                    <p className="text-xs text-gray-500">
                      Seller: {item.sellerId || "Unknown"} · Quantity:{" "}
                      {item.quantity}
                    </p>

                    <span
                      className={`mt-2 inline-block rounded-full px-2.5 py-1 text-xs ${getStatusClass(
                        item.status || "Pending"
                      )}`}
                    >
                      {item.status || "Pending"}
                    </span>
                  </div>

                  <p className="whitespace-nowrap font-medium text-gray-900 dark:text-white">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}

              {!selectedOrder.items?.length && (
                <p className="text-sm text-gray-500">
                  No item details available.
                </p>
              )}
            </div>

            <div className="mt-6">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Update All Order Item Statuses
              </label>

              <select
                value={selectedOrder.orderStatus}
                disabled={updating === selectedOrder._id}
                onChange={(e) =>
                  updateStatus(selectedOrder, e.target.value)
                }
                className={`${inputClass} w-full`}
              >
                {statuses.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setSelectedOrder(null)}
              className="mt-5 w-full rounded-lg border border-gray-300 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}