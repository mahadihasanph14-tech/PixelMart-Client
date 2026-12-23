"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Store,
  Package,
  ShoppingBag,
  Star,
  CalendarDays,
  ArrowLeft,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { ProductCard } from "@/components/product-card";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Seller {
  _id: string;
  name: string;
  image?: string;
  bio?: string;
  createdAt: string;
}

interface Product {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  image?: string;
  averageRating?: number;
  reviewCount?: number;
  totalSales?: number;
  sellerId: string;
  sellerName?: string;
  tags?: string[];
}

interface SellerStats {
  totalProducts: number;
  totalSales: number;
  totalReviews: number;
  averageRating: number;
}

export default function PublicSellerProfilePage() {
  const params = useParams();
  const sellerId = params.id as string;

  const [seller, setSeller] = useState<Seller | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState<SellerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sellerId) return;

    async function loadSellerProfile() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/users/seller/${sellerId}`
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load seller profile"
          );
        }

        setSeller(result.seller);
        setProducts(result.products || []);
        setStats(result.stats);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    loadSellerProfile();
  }, [sellerId]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !seller) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
        <AlertCircle className="mb-4 h-12 w-12 text-destructive" />

        <h1 className="text-2xl font-bold">
          Seller Not Found
        </h1>

        <p className="mt-2 text-muted-foreground">
          {error || "This seller profile is unavailable."}
        </p>

        <Link
          href="/explore"
          className="mt-6 rounded-lg bg-primary px-5 py-2.5 text-primary-foreground"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        <Link
          href="/explore"
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>

        {/* Seller Profile Header */}
        <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">

          <div className="h-32 bg-gradient-to-r from-primary/30 via-primary/10 to-background sm:h-44" />

          <div className="px-5 pb-6 sm:px-8">

            <div className="-mt-14 flex flex-col gap-5 sm:-mt-16 sm:flex-row sm:items-end">

              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-muted shadow-md sm:h-32 sm:w-32">
                {seller.image ? (
                  <img
                    src={seller.image}
                    alt={seller.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Store className="h-12 w-12 text-muted-foreground" />
                )}
              </div>

              <div className="flex-1 pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold sm:text-3xl">
                    {seller.name}
                  </h1>

                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    Verified Seller
                  </span>
                </div>

                <p className="mt-2 text-sm text-muted-foreground">
                  Digital Marketplace Seller
                </p>
              </div>

              <div className="pb-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CalendarDays className="h-4 w-4" />
                  Joined{" "}
                  {seller.createdAt
                    ? new Date(seller.createdAt).toLocaleDateString(
                        "en-US",
                        {
                          month: "long",
                          year: "numeric",
                        }
                      )
                    : "PixelMart"}
                </div>
              </div>
            </div>

            {seller.bio && (
              <p className="mt-6 max-w-3xl leading-7 text-muted-foreground">
                {seller.bio}
              </p>
            )}
          </div>
        </section>

        {/* Seller Statistics */}
        <section className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">

          <StatCard
            icon={<Package className="h-5 w-5" />}
            label="Products"
            value={stats?.totalProducts ?? 0}
          />

          <StatCard
            icon={<ShoppingBag className="h-5 w-5" />}
            label="Total Sales"
            value={stats?.totalSales ?? 0}
          />

          <StatCard
            icon={<Star className="h-5 w-5" />}
            label="Average Rating"
            value={stats?.averageRating ?? 0}
          />

          <StatCard
            icon={<Store className="h-5 w-5" />}
            label="Reviews"
            value={stats?.totalReviews ?? 0}
          />

        </section>

        {/* Seller Products */}
        <section className="mt-12">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">
                Seller Products
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Explore products offered by {seller.name}.
              </p>
            </div>

            <span className="rounded-full bg-muted px-3 py-1.5 text-sm font-medium">
              {products.length} Products
            </span>
          </div>

          {products.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-card px-5 py-16 text-center">
              <Package className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />

              <h3 className="text-lg font-semibold">
                No Products Available
              </h3>

              <p className="mt-2 text-sm text-muted-foreground">
                This seller has not published any approved products yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                />
              ))}
            </div>
          )}

        </section>
      </div>
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>

      <p className="text-sm text-muted-foreground">
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold">
        {value.toLocaleString()}
      </p>
    </div>
  );
}