"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { ProductPreview } from "@/components/product-card";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const PAGE_SIZE = 24;

export function HeroProductShowcase() {
  const [products, setProducts] = useState<ProductPreview[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchProducts() {
      try {
        const allProducts: ProductPreview[] = [];
        const seenIds = new Set<string>();

        let page = 1;

        while (page <= 500) {
          const response = await fetch(
            `${API_URL}/api/products?limit=${PAGE_SIZE}&page=${page}`,
            { cache: "no-store" },
          );

          if (!response.ok) break;

          const result = await response.json();

          const list = Array.isArray(result)
            ? result
            : result.items ??
              result.products ??
              result.data?.items ??
              result.data?.products ??
              result.data ??
              [];

          if (!Array.isArray(list) || list.length === 0) break;

          const newProducts = list.filter((item: ProductPreview) => {
            if (!item._id || seenIds.has(item._id)) return false;

            seenIds.add(item._id);
            return true;
          });

          if (newProducts.length === 0) break;

          allProducts.push(...newProducts);

          page++;
        }

        if (active) {
          setProducts(allProducts);
        }
      } catch (error) {
        console.error("Showcase products could not load:", error);
      }
    }

    fetchProducts();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (products.length < 2) return;

    const timer = setInterval(() => {
      setActiveIndex((current) => (current + 1) % products.length);
    }, 13000);

    return () => clearInterval(timer);
  }, [products.length]);

  const product = products[activeIndex];

  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <div className="absolute inset-5 rounded-full bg-blue-500/20 blur-[100px]" />
      <div className="absolute inset-20 rounded-full bg-cyan-400/20 blur-[80px]" />

      <div className="relative grid h-[440px] place-items-center sm:h-[500px]">
        {product ? (
          <Link
            key={product._id}
            href={`/product/${product._id}`}
            className="showcase-single-card group absolute bottom-12 right-0 z-10 block h-[360px] w-[88%] overflow-hidden rounded-3xl border border-white/20 bg-slate-900 shadow-2xl sm:h-[440px] sm:w-[90%]"
          >
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
              />
            ) : (
              <div className="grid h-full place-items-center bg-gradient-to-br from-blue-600 via-cyan-500 to-purple-600">
                <Sparkles size={65} className="text-white" />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/10 to-transparent" />

            <div className="absolute left-4 top-4 rounded-full border border-white/20 bg-slate-950/60 px-4 py-2 text-xs font-bold text-white backdrop-blur-xl">
              <Sparkles className="mr-2 inline text-cyan-400" size={14} />
              PIXELMART FEATURED
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-5 text-white sm:p-6">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-300">
                {product.category}
              </p>

              <h3 className="mt-2 line-clamp-2 text-xl font-black sm:text-2xl">
                {product.name}
              </h3>

              <div className="mt-4 flex items-center justify-between border-t border-white/20 pt-4">
                <span className="text-xl font-black">
                  ${Number(product.price).toFixed(2)}
                </span>

                <span className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold transition group-hover:bg-cyan-500">
                  Explore <ArrowUpRight size={17} />
                </span>
              </div>
            </div>
          </Link>
        ) : (
          <div className="absolute bottom-12 right-0 grid h-[360px] w-[88%] place-items-center rounded-3xl border border-white/20 bg-gradient-to-br from-blue-600/30 via-cyan-500/20 to-purple-600/30 shadow-2xl sm:h-[440px] sm:w-[90%]">
            <Sparkles size={55} className="text-cyan-400" />
          </div>
        )}

        <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/10 bg-slate-950/85 px-5 py-3 text-xs font-bold text-white shadow-xl backdrop-blur-xl">
          <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />

          {products.length > 0
            ? `${activeIndex + 1} / ${products.length} PRODUCTS`
            : "DISCOVER PIXELMART"}
        </div>
      </div>

      <style jsx>{`
        .showcase-single-card {
          animation:
            cardFloat 5s ease-in-out infinite,
            cardAppear 0.8s ease both;
          transform: perspective(1000px) rotateY(-8deg) rotateX(3deg);
          transition:
            transform 0.5s ease,
            box-shadow 0.5s ease;
        }

        .showcase-single-card:hover {
          transform: perspective(1000px) rotateY(0deg) rotateX(0deg)
            scale(1.04);
          box-shadow: 0 30px 80px rgba(37, 99, 235, 0.3);
        }

        @keyframes cardFloat {
          0%, 100% {
            translate: 0 0;
          }
          50% {
            translate: 0 -12px;
          }
        }

        @keyframes cardAppear {
          from {
            opacity: 0;
            scale: 0.94;
          }
          to {
            opacity: 1;
            scale: 1;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .showcase-single-card {
            animation: none;
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}