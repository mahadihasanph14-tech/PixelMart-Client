"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShoppingBag,
  LogOut,
  ShoppingCart,
  Bell,
  ChevronDown,
  UserCircle,
  LayoutDashboard,
  User,
} from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type ProfileData = {
  name?: string;
  email?: string;
  image?: string;
  role?: string;
};

export function SiteHeader() {
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { data: session, isPending } = authClient.useSession();

  const [cartCount, setCartCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const loadHeaderData = useCallback(async () => {
    if (!session?.user) {
      setCartCount(0);
      setUnreadCount(0);
      setProfile(null);
      return;
    }

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) return;

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [cartResponse, notificationResponse, profileResponse] =
        await Promise.all([
          fetch(`${API_URL}/api/cart`, {
            headers,
            cache: "no-store",
          }),
          fetch(`${API_URL}/api/notifications`, {
            headers,
            cache: "no-store",
          }),
          fetch(`${API_URL}/api/users/me`, {
            headers,
            cache: "no-store",
          }),
        ]);

      if (cartResponse.ok) {
        const result = await cartResponse.json();
        const items =
          result.cart?.items ?? result.data?.items ?? result.items ?? [];

        if (Array.isArray(items)) {
          setCartCount(
            items.reduce(
              (total: number, item: { quantity?: number }) =>
                total + (Number(item.quantity) || 0),
              0,
            ),
          );
        }
      }

      if (notificationResponse.ok) {
        const result = await notificationResponse.json();

        if (result.success) {
          setUnreadCount(Number(result.unreadCount) || 0);
        }
      }

      if (profileResponse.ok) {
        const result = await profileResponse.json();

        const user =
          result.user ?? result.data?.user ?? result.data ?? result.profile;

        if (user) {
          setProfile({
            name: user.name,
            email: user.email,
            image: user.image,
            role: user.role,
          });
        }
      }
    } catch {
      // Header data is optional.
    }
  }, [session?.user]);

  useEffect(() => {
    loadHeaderData();

    if (!session?.user) return;

    const interval = setInterval(loadHeaderData, 30000);

    const handleProfileUpdate = () => {
      loadHeaderData();
    };

    window.addEventListener("pixelmart-profile-updated", handleProfileUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener(
        "pixelmart-profile-updated",
        handleProfileUpdate,
      );
    };
  }, [loadHeaderData, session?.user]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  async function handleSignOut() {
    setDropdownOpen(false);
    await authClient.signOut();

    setCartCount(0);
    setUnreadCount(0);
    setProfile(null);

    router.refresh();
    router.push("/login");
  }

  const role = (
    profile?.role ||
    (session?.user as { role?: string } | undefined)?.role ||
    "Buyer"
  ).toLowerCase();

  const dashboardHref = "/dashboard";

  const profileHref =
    role === "seller"
      ? "/dashboard/seller/profile"
      : role === "admin"
        ? "/dashboard/admin/profile"
        : "/dashboard/buyer/profile";

  const displayName =
    profile?.name || session?.user?.name || "My Account";

  const profileImage = profile?.image || session?.user?.image || "";

  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-xl"
      style={{
        borderColor: "var(--border)",
        background: "color-mix(in srgb, var(--background) 88%, transparent)",
      }}
    >
      <div className="container-pm flex h-[76px] items-center justify-between gap-5">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <Image
            src="/pixelmart-logo.png"
            alt="PixelMart"
            width={64}
            height={64}
            priority
            className="h-12 w-12 rounded-lg border border-teal-400/70 object-cover p-0.5"
          />

          <span className="text-xl font-bold tracking-tight text-[var(--foreground)]">
            Pixel<span className="text-teal-500">Mart</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-semibold md:flex">
          <Link href="/">Home</Link>
          <Link href="/explore">Explore Products</Link>
          <Link href="/become-a-seller">Become a Seller</Link>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {!isPending && session?.user ? (
            <>
              <Link
                href="/dashboard/notifications"
                aria-label="Notifications"
                title="Notifications"
                className="relative grid h-10 w-10 place-items-center rounded-xl border transition hover:bg-teal-500/10"
                style={{ borderColor: "var(--border)" }}
              >
                <Bell size={19} />

                {unreadCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>

              <Link
                href="/dashboard/buyer/cart"
                aria-label="Shopping Cart"
                title="Shopping Cart"
                className="relative grid h-10 w-10 place-items-center rounded-xl border transition hover:bg-teal-500/10"
                style={{ borderColor: "var(--border)" }}
              >
                <ShoppingCart size={19} />

                {cartCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-600 px-1 text-[10px] font-bold text-white">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>

              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((open) => !open)}
                  aria-expanded={dropdownOpen}
                  aria-label="Open profile menu"
                  className="flex items-center gap-2 rounded-full border p-1.5 transition hover:bg-teal-500/10"
                  style={{ borderColor: "var(--border)" }}
                >
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt={displayName}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-teal-500 text-sm font-bold text-white">
                      {initial}
                    </div>
                  )}

                  <ChevronDown
                    size={16}
                    className={`hidden transition-transform sm:block ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {dropdownOpen && (
                  <div
                    className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-2xl border shadow-xl"
                    style={{
                      background: "var(--surface)",
                      borderColor: "var(--border)",
                    }}
                  >
                    <div
                      className="flex items-center gap-3 border-b p-4"
                      style={{ borderColor: "var(--border)" }}
                    >
                      {profileImage ? (
                        <img
                          src={profileImage}
                          alt={displayName}
                          className="h-12 w-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-teal-500 text-lg font-bold text-white">
                          {initial}
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">
                          {displayName}
                        </p>
                        <p className="truncate text-xs text-[var(--muted)]">
                          {profile?.email || session.user.email}
                        </p>
                        <p className="mt-1 text-xs font-semibold capitalize text-teal-500">
                          {role}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1 p-2">
                      <Link
                        href={profileHref}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-teal-500/10"
                      >
                        <User size={17} />
                        My Profile
                      </Link>

                      <Link
                        href={dashboardHref}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-teal-500/10"
                      >
                        <LayoutDashboard size={17} />
                        Dashboard
                      </Link>

                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-500 transition hover:bg-red-500/10"
                      >
                        <LogOut size={17} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : !isPending ? (
            <>
              <Link
                href="/login"
                className="pm-outline hidden text-sm sm:inline-flex"
              >
                Login
              </Link>

              <Link href="/register" className="pm-button text-sm">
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