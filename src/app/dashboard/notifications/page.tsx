"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  Trash2,
  Loader2,
  Package,
  CreditCard,
  Star,
  ShoppingBag,
  Info,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type NotificationType =
  | "Order"
  | "Payment"
  | "Product"
  | "Review"
  | "System";

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: NotificationType;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

const icons = {
  Order: Package,
  Payment: CreditCard,
  Product: ShoppingBag,
  Review: Star,
  System: Info,
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"All" | "Unread">("All");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [updatingAll, setUpdatingAll] = useState(false);

  const getToken = useCallback(async () => {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      throw new Error("Authentication failed. Please login again.");
    }

    return data.token;
  }, []);

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);

      const token = await getToken();

      const response = await fetch(`${API_URL}/api/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load notifications");
      }

      const items = Array.isArray(result.notifications)
        ? result.notifications
        : [];

      setNotifications(items);
      setUnreadCount(
        typeof result.unreadCount === "number"
          ? result.unreadCount
          : items.filter((item: Notification) => !item.isRead).length
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load notifications"
      );
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  async function markAsRead(id: string) {
    const notification = notifications.find((item) => item._id === id);

    if (!notification || notification.isRead || processingId) return;

    try {
      setProcessingId(id);

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/notifications/${id}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update notification");
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );

      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setProcessingId(null);
    }
  }

  async function markAllAsRead() {
    if (unreadCount === 0 || updatingAll) return;

    try {
      setUpdatingAll(true);

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/notifications/read-all`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update notifications");
      }

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);
      toast.success("All notifications marked as read");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setUpdatingAll(false);
    }
  }

  async function removeNotification(id: string) {
    if (processingId) return;

    try {
      setProcessingId(id);

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/notifications/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete notification");
      }

      const removed = notifications.find((item) => item._id === id);

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      );

      if (removed && !removed.isRead) {
        setUnreadCount((count) => Math.max(0, count - 1));
      }

      toast.success("Notification deleted");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setProcessingId(null);
    }
  }

  const visibleNotifications = notifications.filter((notification) =>
    filter === "Unread" ? !notification.isRead : true
  );

  function formatDate(date: string) {
    return new Date(date).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
            <Bell size={25} />
          </div>

          <div>
            <h1 className="text-3xl font-bold">Notifications</h1>
            <p className="mt-1 text-sm text-gray-500">
              Stay updated with your PixelMart activity.
            </p>
          </div>
        </div>

        <button
          onClick={markAllAsRead}
          disabled={unreadCount === 0 || updatingAll}
          className="inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
        >
          {updatingAll ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <CheckCheck size={17} />
          )}
          Mark all as read
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <p className="text-sm text-gray-500">Total Notifications</p>
          <p className="mt-2 text-3xl font-bold">{notifications.length}</p>
        </div>

        <div className="rounded-2xl border bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <p className="text-sm text-gray-500">Unread Notifications</p>
          <p className="mt-2 text-3xl font-bold text-blue-600">
            {unreadCount}
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <p className="text-sm text-gray-500">Read Notifications</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {notifications.length - unreadCount}
          </p>
        </div>
      </div>

      <div className="flex gap-2 border-b pb-3 dark:border-gray-800">
        {(["All", "Unread"] as const).map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              filter === item
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
            }`}
          >
            {item}
            {item === "Unread" && ` (${unreadCount})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-blue-600" size={32} />
        </div>
      ) : visibleNotifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed py-16 text-center dark:border-gray-700">
          <Bell className="mx-auto mb-4 text-gray-400" size={42} />
          <h2 className="text-lg font-bold">No notifications found</h2>
          <p className="mt-2 text-sm text-gray-500">
            {filter === "Unread"
              ? "You are all caught up!"
              : "Your notifications will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleNotifications.map((notification) => {
            const Icon = icons[notification.type] || Info;

            return (
              <div
                key={notification._id}
                className={`rounded-2xl border p-4 transition sm:p-5 ${
                  notification.isRead
                    ? "border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
                    : "border-blue-200 bg-blue-50/70 dark:border-blue-900 dark:bg-blue-950/20"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-white p-3 text-blue-600 shadow-sm dark:bg-gray-800">
                    <Icon size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold">{notification.title}</h3>

                      {!notification.isRead && (
                        <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">
                          New
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                      {notification.message}
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                      {formatDate(notification.createdAt)}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      {notification.link && (
                        <Link
                          href={notification.link}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
                        >
                          View details <ExternalLink size={14} />
                        </Link>
                      )}

                      {!notification.isRead && (
                        <button
                          onClick={() => markAsRead(notification._id)}
                          disabled={processingId === notification._id}
                          className="text-sm font-semibold text-green-600 hover:underline disabled:opacity-50"
                        >
                          Mark as read
                        </button>
                      )}

                      <button
                        onClick={() => removeNotification(notification._id)}
                        disabled={processingId === notification._id}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-red-500 hover:underline disabled:opacity-50"
                      >
                        {processingId === notification._id ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Trash2 size={14} />
                        )}
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}