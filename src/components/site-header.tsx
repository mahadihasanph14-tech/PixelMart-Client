import Link from "next/link";
import { ShoppingBag, Sparkles } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b backdrop-blur-xl" style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--background) 88%, transparent)" }}>
      <div className="container-pm flex h-[76px] items-center justify-between gap-5">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500 text-xl font-black text-white">P</span>
          <span><span className="block text-lg font-extrabold tracking-tight">PixelMart</span><span className="block text-[10px] tracking-[.24em] pm-muted">DIGITAL MARKETPLACE</span></span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-semibold md:flex">
          <Link href="/">Home</Link><Link href="/explore">Explore Products</Link><Link href="/become-a-seller">Become a Seller</Link>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login" className="pm-outline hidden text-sm sm:inline-flex">Login</Link>
          <Link href="/register" className="pm-button text-sm"><ShoppingBag size={15}/> Get Started</Link>
        </div>
      </div>
    </header>
  );
}
