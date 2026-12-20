"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { authClient } from "@/lib/auth-client";

const menus = {
  Buyer: [
    
    { name: "Compare Products", href: "/dashboard/buyer/compare" },
    { name: "Overview", href: "/dashboard" },
    { name: "Explore Products", href: "/explore" },
    { name: "My Orders", href: "/dashboard/buyer/orders" },
    { name: "Wishlist", href: "/dashboard/buyer/wishlist" },
    { name: "My Profile", href: "/dashboard/buyer/profile" },
  ],
  Seller: [
    { name: "Overview", href: "/dashboard" },
    { name: "My Products", href: "/dashboard/seller/products" },
    { name: "Add Product", href: "/dashboard/seller/products/new" },
    { name: "Orders", href: "/dashboard/seller/orders" },
    { name: "My Profile", href: "/dashboard/seller/profile" },
  ],
  Admin: [
    { name: "Overview", href: "/dashboard" },
    { name: "All Products", href: "/dashboard/admin/products" },
    { name: "All Users", href: "/dashboard/admin/users" },
    { name: "All Orders", href: "/dashboard/admin/orders" },
    { name: "Analytics", href: "/dashboard/admin/analytics" },
  ],
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const { data, isPending } = authClient.useSession();

  const role =
    (data?.user as { role?: string } | undefined)?.role || "Buyer";

  const userMenus = menus[role as keyof typeof menus] || menus.Buyer;

  useEffect(() => {
    if (!isPending && !data?.user) {
      router.replace("/login");
    }
  }, [data, isPending, router]);

  if (isPending || !data?.user) {
    return (
      <div className="grid min-h-screen place-items-center">
        <p className="pm-muted">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] md:flex">
      <aside className="w-full border-b border-gray-200 p-5 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <Link href="/" className="text-2xl font-black">
          Pixel<span className="text-orange-500">Mart</span>
        </Link>

        <div className="mt-8 rounded-xl bg-orange-50 p-4">
          <p className="font-bold text-gray-900">
            {data.user.name}
          </p>
          <p className="mt-1 text-xs font-semibold text-orange-600">
            {role}
          </p>
        </div>

        <nav className="mt-7 flex flex-wrap gap-2 md:flex-col">
          {userMenus.map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-orange-500 text-white"
                    : "pm-muted hover:bg-orange-50 hover:text-orange-600"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={async () => {
            await authClient.signOut();
            router.push("/login");
            router.refresh();
          }}
          className="mt-8 w-full rounded-lg border border-red-200 px-4 py-3 text-left text-sm font-semibold text-red-500 hover:bg-red-50"
        >
          Sign Out
        </button>
      </aside>

      <main className="min-w-0 flex-1 p-5 md:p-8">
        {children}
      </main>
    </div>
  );
}