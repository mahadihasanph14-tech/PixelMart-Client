import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Download,
  Layers3,
  Search,
  ShieldCheck,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { ProductCard, type ProductPreview } from "@/components/product-card";

const demos: ProductPreview[] = [
  {
    _id: "1",
    name: "Aurora UI Dashboard Kit",
    category: "UI Kits",
    price: 24,
    rating: 4.9,
    badge: "Bestseller",
  },
  {
    _id: "2",
    name: "Studio Icon Collection",
    category: "Icons",
    price: 12,
    rating: 4.8,
    badge: "Popular",
  },
  {
    _id: "3",
    name: "SaaS Landing Page Template",
    category: "Templates",
    price: 32,
    rating: 5.0,
    badge: "New",
  },
];
const categories = [
  "UI Kits",
  "Website Templates",
  "Source Code",
  "Icons & Graphics",
  "E-books",
  "Presentation",
];
export default function HomePage() {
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
              <Sparkles size={14} /> THE CREATOR-POWERED DIGITAL MARKETPLACE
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
            <div className="absolute -inset-8 rounded-[40px] bg-blue-500/10 blur-3xl" />
            <div className="relative grid grid-cols-2 gap-4">
              <div className="pm-card col-span-2 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold pm-muted">
                    CREATOR TOOLKIT / 2026
                  </span>
                  <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-bold text-blue-500">
                    Featured
                  </span>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-3">
                  {["#3B82F6", "#38BDF8", "#A78BFA"].map((c) => (
                    <div
                      key={c}
                      className="h-24 rounded-xl"
                      style={{
                        background: `linear-gradient(145deg, ${c}, #082b45)`,
                      }}
                    />
                  ))}
                </div>
                <div className="mt-4 text-xl font-black">
                  Make your next idea real.
                </div>
                <p className="mt-1 text-sm pm-muted">
                  A curated collection of creator essentials.
                </p>
              </div>
              <div className="pm-card p-5">
                <Layers3 className="text-blue-500" />
                <div className="mt-4 text-2xl font-black">2.4k+</div>
                <div className="text-xs pm-muted">Creative assets</div>
              </div>
              <div className="pm-card p-5">
                <BadgeCheck className="text-cyan-500" />
                <div className="mt-4 text-2xl font-black">Creator-led</div>
                <div className="text-xs pm-muted">Independent talent</div>
              </div>
            </div>
          </div>
        </section>

        <section
          className="border-y py-6"
          style={{ borderColor: "var(--border)", background: "var(--surface)" }}
        >
          <div className="container-pm flex flex-wrap items-center justify-center gap-3">
            {categories.map((c) => (
              <Link
                key={c}
                href={`/explore?category=${encodeURIComponent(c)}`}
                className="rounded-full border px-4 py-2 text-sm font-semibold transition hover:border-blue-500 hover:text-blue-500"
                style={{ borderColor: "var(--border)" }}
              >
                {c}
              </Link>
            ))}
          </div>
        </section>

        <section className="container-pm py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.2em] text-blue-500">
                Curated for creators
              </p>
              <h2 className="mt-2 text-3xl font-black">Featured products</h2>
              <p className="mt-2 pm-muted">
                A preview of the digital goods you can discover on PixelMart.
              </p>
            </div>
            <Link href="/explore" className="font-bold text-blue-500">
              Browse marketplace →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {demos.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
          <p className="mt-4 text-xs pm-muted">
            Preview cards are design placeholders until the live product API is
            connected.
          </p>
        </section>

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
              ].map((x) => (
                <div className="pm-card p-6" key={x.title}>
                  <x.icon className="text-blue-500" size={25} />
                  <h3 className="mt-5 text-lg font-bold">{x.title}</h3>
                  <p className="mt-2 text-sm leading-6 pm-muted">{x.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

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
      <footer
        className="border-t py-8"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="container-pm flex flex-col justify-between gap-3 text-sm pm-muted sm:flex-row">
          <span>
            © {new Date().getFullYear()} PixelMart. Digital marketplace.
          </span>
          <span>Built for creators, designed for discovery.</span>
        </div>
      </footer>
    </>
  );
}
