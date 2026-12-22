"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  LayoutDashboard,
  LogOut,
  ShoppingCart,
  Bell,
} from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export function SiteHeader() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [cartCount, setCartCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadHeaderData = useCallback(async () => {
    if (!session?.user) {
      setCartCount(0);
      setUnreadCount(0);
      return;
    }

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) return;

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      // Load cart count
      const cartResponse = await fetch(`${API_URL}/api/cart`, {
        headers,
        cache: "no-store",
      });

      if (cartResponse.ok) {
        const result = await cartResponse.json();

        const items =
          result.cart?.items ??
          result.data?.items ??
          result.items ??
          [];

        if (Array.isArray(items)) {
          const count = items.reduce(
            (total: number, item: { quantity?: number }) =>
              total + (Number(item.quantity) || 0),
            0
          );

          setCartCount(count);
        }
      }

      // Load unread notifications
      const notificationResponse = await fetch(
        `${API_URL}/api/notifications`,
        {
          headers,
          cache: "no-store",
        }
      );

      if (notificationResponse.ok) {
        const result = await notificationResponse.json();

        if (result.success) {
          setUnreadCount(Number(result.unreadCount) || 0);
        }
      }
    } catch {
      // Header counters are optional.
    }
  }, [session?.user]);

  useEffect(() => {
    loadHeaderData();

    if (!session?.user) return;

    // Refresh notification and cart counts periodically.
    const interval = setInterval(loadHeaderData, 30000);

    return () => clearInterval(interval);
  }, [loadHeaderData, session?.user]);

  async function handleSignOut() {
    await authClient.signOut();

    setCartCount(0);
    setUnreadCount(0);

    router.refresh();
    router.push("/login");
  }

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-xl"
      style={{
        borderColor: "var(--border)",
        background:
          "color-mix(in srgb, var(--background) 88%, transparent)",
      }}
    >
      <div className="container-pm flex h-[76px] items-center justify-between gap-5">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500 text-xl font-black text-white">
            P
          </span>

          <span>
            <span className="block text-lg font-extrabold tracking-tight">
              PixelMart
            </span>

            <span className="block text-[10px] tracking-[.24em] pm-muted">
              DIGITAL MARKETPLACE
            </span>
          </span>
        </Link>

        {/* Navigation */}
        <nav className="hidden items-center gap-7 text-sm font-semibold md:flex">
          <Link href="/">Home</Link>
          <Link href="/explore">Explore Products</Link>
          <Link href="/become-a-seller">Become a Seller</Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {!isPending && session?.user ? (
            <>
              {/* Notifications */}
              <Link
                href="/dashboard/notifications"
                aria-label="Notifications"
                title="Notifications"
                className="relative grid h-10 w-10 place-items-center rounded-xl border transition hover:bg-blue-500/10"
                style={{ borderColor: "var(--border)" }}
              >
                <Bell size={19} />

                {unreadCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>

              {/* Shopping Cart */}
              <Link
                href="/dashboard/buyer/cart"
                aria-label="Shopping Cart"
                title="Shopping Cart"
                className="relative grid h-10 w-10 place-items-center rounded-xl border transition hover:bg-blue-500/10"
                style={{ borderColor: "var(--border)" }}
              >
                <ShoppingCart size={19} />

                {cartCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>

              {/* Dashboard */}
              <Link
                href="/dashboard"
                className="pm-outline inline-flex items-center gap-2 text-sm"
              >
                <LayoutDashboard size={15} />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>

              {/* Sign Out */}
              <button
                onClick={handleSignOut}
                className="pm-button inline-flex items-center gap-2 text-sm"
              >
                <LogOut size={15} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : !isPending ? (
            <>
              <Link
                href="/login"
                className="pm-outline hidden text-sm sm:inline-flex"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="pm-button text-sm"
              >
                <ShoppingBag size={15} />
                Get Started
              </Link>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}