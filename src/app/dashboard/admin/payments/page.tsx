"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Payment {
  _id: string;
  orderNumber?: string;
  buyerEmail?: string;
  buyerName?: string;
  totalAmount: number;
  currency?: string;
  paymentStatus: string;
  paymentIntentId?: string;
  stripePaymentIntentId?: string;
  stripeSessionId?: string;
  paymentMethod?: string;
  createdAt?: string;
}

interface Stats {
  totalPayments: number;
  paidPayments: number;
  pendingPayments: number;
  failedPayments: number;
  refundedPayments: number;
  totalRevenue: number;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalPayments: 0,
    paidPayments: 0,
    pendingPayments: 0,
    failedPayments: 0,
    refundedPayments: 0,
    totalRevenue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedPayment, setSelectedPayment] =
    useState<Payment | null>(null);

  const getPayments = useCallback(async () => {
    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      const params = new URLSearchParams({
        search,
        paymentStatus,
        page: String(page),
        limit: "10",
      });

      const response = await fetch(
        `${API_URL}/api/admin/payments?${params}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load payments");
      }

      setPayments(result.payments || []);
      setStats({
        totalPayments: result.stats?.totalPayments || 0,
        paidPayments: result.stats?.paidPayments || 0,
        pendingPayments: result.stats?.pendingPayments || 0,
        failedPayments: result.stats?.failedPayments || 0,
        refundedPayments: result.stats?.refundedPayments || 0,
        totalRevenue: result.stats?.totalRevenue || 0,
      });

      setTotalPages(result.pagination?.totalPages || 1);
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "Failed to load payments"
      );
    } finally {
      setLoading(false);
    }
  }, [search, paymentStatus, page]);

  useEffect(() => {
    const timer = setTimeout(getPayments, 300);
    return () => clearTimeout(timer);
  }, [getPayments]);

  function formatAmount(amount: number, currency?: string) {
    const code = (currency || "USD").toUpperCase();

    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: code,
      }).format(amount);
    } catch {
      return `${code} ${Number(amount || 0).toFixed(2)}`;
    }
  }

  function getStatusClass(status: string) {
    switch (status) {
      case "Paid":
        return "bg-green-100 text-green-700";

      case "Pending":
        return "bg-yellow-100 text-yellow-700";

      case "Failed":
        return "bg-red-100 text-red-700";

      case "Refunded":
        return "bg-purple-100 text-purple-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  }

  const statCards = [
    {
      label: "Total Payments",
      value: stats.totalPayments,
      color: "text-blue-600",
    },
    {
      label: "Successful Payments",
      value: stats.paidPayments,
      color: "text-green-600",
    },
    {
      label: "Pending Payments",
      value: stats.pendingPayments,
      color: "text-yellow-600",
    },
    {
      label: "Failed Payments",
      value: stats.failedPayments,
      color: "text-red-600",
    },
    {
      label: "Refunded Payments",
      value: stats.refundedPayments,
      color: "text-purple-600",
    },
  ];

  const inputClass =
    "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Payment Management
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Monitor marketplace transactions and payment records.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <p className="text-sm text-gray-500">{card.label}</p>

            <p className={`mt-2 text-2xl font-bold ${card.color}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <p className="text-sm text-gray-500">Total Paid Revenue</p>

        <p className="mt-2 text-3xl font-bold text-green-600">
          {formatAmount(stats.totalRevenue)}
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 md:flex-row">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search order, buyer or transaction ID..."
          className={`${inputClass} flex-1`}
        />

        <select
          value={paymentStatus}
          onChange={(e) => {
            setPaymentStatus(e.target.value);
            setPage(1);
          }}
          className={inputClass}
        >
          <option value="All">All Payments</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
          <option value="Refunded">Refunded</option>
        </select>

        <button
          onClick={getPayments}
          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Refresh
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            Transaction History
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading payments...
          </div>
        ) : payments.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No payment records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Buyer</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Payment Status</th>
                  <th className="px-5 py-3">Transaction ID</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {payments.map((payment) => {
                  const transactionId =
                    payment.paymentIntentId ||
                    payment.stripePaymentIntentId ||
                    payment.stripeSessionId;

                  return (
                    <tr key={payment._id}>
                      <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">
                        {payment.orderNumber || payment._id.slice(-8)}
                      </td>

                      <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                        {payment.buyerEmail || payment.buyerName || "Unknown"}
                      </td>

                      <td className="px-5 py-4 font-semibold text-gray-900 dark:text-white">
                        {formatAmount(
                          Number(payment.totalAmount || 0),
                          payment.currency
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                            payment.paymentStatus
                          )}`}
                        >
                          {payment.paymentStatus}
                        </span>
                      </td>

                      <td className="max-w-40 truncate px-5 py-4 text-xs text-gray-500">
                        {transactionId || "Not available"}
                      </td>

                      <td className="px-5 py-4 text-gray-500">
                        {payment.createdAt
                          ? new Date(payment.createdAt).toLocaleDateString()
                          : "—"}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => setSelectedPayment(payment)}
                          className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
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

      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Payment Details
              </h2>

              <button
                onClick={() => setSelectedPayment(null)}
                className="text-xl text-gray-500"
              >
                ×
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <p className="text-xs text-gray-500">Order Number</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {selectedPayment.orderNumber || selectedPayment._id}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Buyer</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {selectedPayment.buyerEmail || "Unknown"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Amount</p>
                <p className="text-xl font-bold text-green-600">
                  {formatAmount(
                    Number(selectedPayment.totalAmount || 0),
                    selectedPayment.currency
                  )}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Payment Status</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {selectedPayment.paymentStatus}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Stripe Transaction ID</p>
                <p className="break-all text-sm text-gray-700 dark:text-gray-300">
                  {selectedPayment.paymentIntentId ||
                    selectedPayment.stripePaymentIntentId ||
                    selectedPayment.stripeSessionId ||
                    "Not available"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Payment Date</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {selectedPayment.createdAt
                    ? new Date(selectedPayment.createdAt).toLocaleString()
                    : "Not available"}
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedPayment(null)}
              className="mt-6 w-full rounded-lg border border-gray-300 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}