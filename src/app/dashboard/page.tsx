"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function DashboardPage() {
  const router = useRouter();

  const { data, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && data?.user) {
      const role =
        (data.user as { role?: string }).role || "Buyer";

      if (role === "Admin") {
        router.replace("/dashboard/admin");
      } else if (role === "Seller") {
        router.replace("/dashboard/seller");
      } else {
        router.replace("/dashboard/buyer");
      }
    }
  }, [data, isPending, router]);

  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold">PixelMart Dashboard</h1>
        <p className="mt-2 pm-muted">
          Preparing your dashboard...
        </p>
      </div>
    </div>
  );
}