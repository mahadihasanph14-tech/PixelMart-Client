"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Download,
  Layers3,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  TrendingUp,
  WandSparkles,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { ProductCard, type ProductPreview } from "@/components/product-card";
import { HeroProductShowcase } from "@/components/hero-product-showcase";
import { AIProductSearch } from "@/components/ai-product-search";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const categories = [
  "Graphics & Design",
  "UI Kits & Templates",
  "Fonts & Typography",
  "Photos & Videos",
  "Audio & Music",
  "3D Models",
  "E-books & Guides",
  "Software & Plugins",
  "Website Themes",
];

type FeaturedSeller = {
  _id: string;
  name: string;
  image?: string;
  bio?: string;
  productCount: number;
  totalSales: number;
};

type FeaturedReview = {
  _id: string;
  buyerName: string;
  rating: number;
  comment: string;
  productName: string;
  product?: {
    name?: string;
    image?: string;
    category?: string;
  };
  createdAt?: string;
};

function getArray(data: any, key: string): any[] {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.[key])) return data.data[key];
  return [];
}

export default function HomePage() {
  const [products, setProducts] = useState<ProductPreview[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<ProductPreview[]>([]);
  const [sellers, setSellers] = useState<FeaturedSeller[]>([]);
  const [reviews, setReviews] = useState<FeaturedReview[]>([]);

  const [loading, setLoading] = useState(true);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const [sellersLoading, setSellersLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchHomeData() {
      const requests = [
        {
          url: `${API_URL}/api/products?limit=6&page=1`,
          key: "items",
        },
        {
          url: `${API_URL}/api/products?sort=popular&limit=6&page=1`,
          key: "items",
        },
        {
          url: `${API_URL}/api/users/featured-sellers`,
          key: "sellers",
        },
        {
          url: `${API_URL}/api/reviews/featured`,
          key: "reviews",
        },
      ];

      const results = await Promise.allSettled(
        requests.map(async (request) => {
          const response = await fetch(request.url, {
            cache: "no-store",
          });

          if (!response.ok) {
            throw new Error("Failed to load homepage data");
          }

          return response.json();
        }),
      );

      if (!active) return;

      const featuredResult = results[0];
      const trendingResult = results[1];
      const sellersResult = results[2];
      const reviewsResult = results[3];

      if (featuredResult.status === "fulfilled") {
        setProducts(
          getArray(featuredResult.value, "items").slice(0, 6),
        );
      } else {
        setError("Failed to load featured products.");
      }

      setLoading(false);

      if (trendingResult.status === "fulfilled") {
        setTrendingProducts(
          getArray(trendingResult.value, "items").slice(0, 6),
        );
      }

      setTrendingLoading(false);

      if (sellersResult.status === "fulfilled") {
        setSellers(
          getArray(sellersResult.value, "sellers").slice(0, 6),
        );
      }

      setSellersLoading(false);

      if (reviewsResult.status === "fulfilled") {
        setReviews(
          getArray(reviewsResult.value, "reviews").slice(0, 8),
        );
      }

      setReviewsLoading(false);
    }

    fetchHomeData();

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <SiteHeader />

      <main>
        <section className="container-pm grid gap-12 py-16 lg:grid-cols-[1.1fr_.9fr] lg:items-center lg:py-24">
          <div>
            <div
              className="mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold text-blue-500"
              style={{
                borderColor: "var(--border)",
                background: "var(--surface)",
              }}
            >
              <Sparkles size={14} />
              THE CREATOR-POWERED DIGITAL MARKETPLACE
            </div>

            <h1 className="max-w-3xl text-5xl font-black leading-[1.06] tracking-tight sm:text-6xl">
              Ideas deserve{" "}
              <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
                beautiful
              </span>{" "}
              digital products.
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 pm-muted">
              Discover thoughtful templates, UI kits, code, graphics and
              creative assets from independent creators.
            </p>

            <form
              action="/explore"
              className="pm-card mt-8 flex max-w-xl items-center gap-3 p-2"
            >
              <Search className="ml-2 pm-muted" size={19} />

              <input
                name="q"
                placeholder="Search UI kits, templates, icons..."
                className="min-w-0 flex-1 bg-transparent px-1 py-3 text-sm outline-none"
              />

              <button className="pm-button">
                Explore <ArrowRight size={16} />
              </button>
            </form>

            <div className="mt-7 flex flex-wrap gap-5 text-xs font-semibold pm-muted">
              <span>✓ Secure checkout</span>
              <span>✓ Instant downloads</span>
              <span>✓ Creator-first</span>
            </div>
          </div>

          <div className="relative">
            <HeroProductShowcase />
          </div>
        </section>

        <section
          className="border-y py-6"
          style={{
            borderColor: "var(--border)",
            background: "var(--surface)",
          }}
        >
          <div className="container-pm flex flex-wrap items-center justify-center gap-3">
            {categories.map((category) => (
              <Link
                key={category}
                href={`/explore?category=${encodeURIComponent(category)}`}
                className="rounded-full border px-4 py-2 text-sm font-semibold transition hover:border-blue-500 hover:text-blue-500"
                style={{ borderColor: "var(--border)" }}
              >
                {category}
              </Link>
            ))}
          </div>
        </section>

        {/* Featured Products */}
        <section className="container-pm py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.2em] text-blue-500">
                Curated for creators
              </p>

              <h2 className="mt-2 text-3xl font-black">
                Featured products
              </h2>

              <p className="mt-2 pm-muted">
                Discover digital products from PixelMart creators.
              </p>
            </div>

            <Link href="/explore" className="font-bold text-blue-500">
              Browse marketplace →
            </Link>
          </div>

          {loading ? (
            <div className="py-12 text-center pm-muted">
              Loading featured products...
            </div>
          ) : error ? (
            <div className="py-12 text-center text-red-500">{error}</div>
          ) : products.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div className="py-12 text-center pm-muted">
              No featured products available yet.
            </div>
          )}
        </section>

        {/* Trending Products */}
        <section
          className="py-20"
          style={{ background: "var(--surface)" }}
        >
          <div className="container-pm">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-blue-500">
                  <TrendingUp size={16} />
                  Popular on PixelMart
                </p>

                <h2 className="mt-2 text-3xl font-black">
                  Trending products
                </h2>

                <p className="mt-2 pm-muted">
                  Explore popular digital products loved by buyers.
                </p>
              </div>

              <Link href="/explore?sort=popular" className="font-bold text-blue-500">
                Explore trending →
              </Link>
            </div>

            {trendingLoading ? (
              <div className="py-12 text-center pm-muted">
                Loading trending products...
              </div>
            ) : trendingProducts.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {trendingProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            ) : (
              <div className="py-12 text-center pm-muted">
                No trending products available yet.
              </div>
            )}
          </div>
        </section>

        {/* Featured Creators */}
        <section className="container-pm py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-blue-500">
                <Store size={16} />
                Meet the creators
              </p>

              <h2 className="mt-2 text-3xl font-black">
                Featured creators
              </h2>

              <p className="mt-2 pm-muted">
                Discover talented creators and their digital collections.
              </p>
            </div>

            <Link href="/explore" className="font-bold text-blue-500">
              Discover creators →
            </Link>
          </div>

          {sellersLoading ? (
            <div className="py-12 text-center pm-muted">
              Loading creators...
            </div>
          ) : sellers.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {sellers.map((seller) => (
                <Link
                  key={seller._id}
                  href={`/seller/${seller._id}`}
                  className="pm-card group flex items-center gap-5 p-6 transition hover:-translate-y-1"
                >
                  {seller.image ? (
                    <img
                      src={seller.image}
                      alt={seller.name}
                      className="h-16 w-16 shrink-0 rounded-full border object-cover"
                      style={{ borderColor: "var(--border)" }}
                    />
                  ) : (
                    <div
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full"
                      style={{ background: "var(--surface)" }}
                    >
                      <Store className="text-blue-500" size={27} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-lg font-bold group-hover:text-blue-500">
                        {seller.name}
                      </h3>

                      <BadgeCheck
                        size={17}
                        className="shrink-0 text-blue-500"
                      />
                    </div>

                    <p className="mt-1 text-sm pm-muted">
                      {seller.productCount} published products
                    </p>

                    <p className="mt-2 text-xs font-semibold text-blue-500">
                      View creator profile →
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center pm-muted">
              No featured creators available yet.
            </div>
          )}
        </section>

        {/* Customer Reviews */}
        <section
          className="py-20"
          style={{ background: "var(--surface)" }}
        >
          <div className="container-pm">
            <div className="mb-8">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-blue-500">
                <Star size={16} />
                Buyer experiences
              </p>

              <h2 className="mt-2 text-3xl font-black">
                What our customers say
              </h2>

              <p className="mt-2 pm-muted">
                Genuine feedback from buyers who purchased digital products.
              </p>
            </div>

            {reviewsLoading ? (
              <div className="py-12 text-center pm-muted">
                Loading customer reviews...
              </div>
            ) : reviews.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {reviews.slice(0, 4).map((review) => (
                  <div className="pm-card flex flex-col p-6" key={review._id}>
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star
                          key={index}
                          size={16}
                          fill={
                            index < review.rating
                              ? "currentColor"
                              : "none"
                          }
                        />
                      ))}
                    </div>

                    <p className="mt-5 flex-1 text-sm leading-7 pm-muted">
                      &ldquo;{review.comment}&rdquo;
                    </p>

                    <div
                      className="mt-5 border-t pt-4"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <p className="font-bold">
                        {review.buyerName || "Buyer"}
                      </p>

                      <p className="mt-1 text-xs pm-muted">
                        Purchased: {review.product?.name || review.productName}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="pm-card py-12 text-center">
                <Star className="mx-auto text-blue-500" size={32} />

                <h3 className="mt-4 text-lg font-bold">
                  No customer reviews yet
                </h3>

                <p className="mt-2 text-sm pm-muted">
                  Customer reviews will appear here after buyers share
                  their experiences.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* AI Product Search */}
        <AIProductSearch />

        {/* Why PixelMart */}
        <section className="py-16" style={{ background: "var(--surface)" }}>
          <div className="container-pm">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-blue-500">
                Why PixelMart
              </p>

              <h2 className="mt-2 text-3xl font-black">
                A better place to create, discover and grow.
              </h2>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {[
                {
                  icon: ShieldCheck,
                  title: "Secure by design",
                  desc: "A verified payment flow and controlled access to purchased digital files.",
                },
                {
                  icon: Download,
                  title: "Instant access",
                  desc: "Find your purchases and download your files from your buyer library.",
                },
                {
                  icon: WandSparkles,
                  title: "Tools for creators",
                  desc: "A focused seller workspace for publishing products and understanding performance.",
                },
              ].map((item) => (
                <div className="pm-card p-6" key={item.title}>
                  <item.icon className="text-blue-500" size={25} />

                  <h3 className="mt-5 text-lg font-bold">{item.title}</h3>

                  <p className="mt-2 text-sm leading-6 pm-muted">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Become a Seller */}
        <section className="container-pm py-20">
          <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 to-cyan-500 p-8 text-white md:flex md:items-center md:justify-between md:p-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.2em] text-white/75">
                Have something worth sharing?
              </p>

              <h2 className="mt-2 text-3xl font-black">
                Turn your creativity into opportunity.
              </h2>

              <p className="mt-2 max-w-xl text-sm text-white/80">
                Apply to become a PixelMart creator and bring your digital
                products to a wider audience.
              </p>
            </div>

            <Link
              href="/become-a-seller"
              className="mt-6 inline-flex rounded-xl bg-white px-5 py-3 font-bold text-blue-700 md:mt-0"
            >
              Become a seller <ArrowRight size={17} className="ml-2" />
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}