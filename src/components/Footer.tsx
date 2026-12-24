import Image from "next/image";
import Link from "next/link";

const linkClass = "transition-colors duration-200 hover:text-teal-400";

export default function Footer() {
  return (
    <footer
      className="border-t"
      style={{
        borderColor: "var(--border)",
        background: "var(--background)",
        color: "var(--muted-foreground)",
      }}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-16">
        <div>
          <Link href="/" className="mb-5 inline-flex items-center gap-3">
            <Image
              src="/pixelmart-logo.png"
              alt="PixelMart"
              width={48}
              height={48}
              className="h-12 w-12 rounded-lg object-cover"
            />

            <span className="text-2xl font-bold text-[var(--foreground)]">
              Pixel<span className="text-teal-500">Mart</span>
            </span>
          </Link>

          <p className="max-w-sm text-sm leading-7">
            Your creative marketplace for premium digital assets. Discover
            inspiring designs, powerful templates, and quality resources to
            bring your ideas to life.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold text-[var(--foreground)]">Marketplace</h3>
          <ul className="space-y-4 text-sm">
            <li>
              <Link href="/explore" className={linkClass}>
                Explore Products
              </Link>
            </li>
            <li>
              <Link href="/become-a-seller" className={linkClass}>
                Become a Seller
              </Link>
            </li>
            <li>
              <Link href="/about" className={linkClass}>
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className={linkClass}>
                Contact
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold text-[var(--foreground)]">Legal</h3>
          <ul className="space-y-4 text-sm">
            <li>
              <Link href="/privacy-policy" className={linkClass}>
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className={linkClass}>
                Terms & Conditions
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold text-[var(--foreground)]">Contact</h3>
          <ul className="space-y-4 text-sm">
            <li>
              <a href="mailto:support@pixelmart.dev" className={linkClass}>
                support@pixelmart.dev
              </a>
            </li>
            <li>Dhaka, Bangladesh</li>
            <li className="flex gap-4">
              <a href="#" className={linkClass}>
                GitHub
              </a>
              <a href="#" className={linkClass}>
                X / Twitter
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-6 py-5 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} PixelMart. All rights reserved.
      </div>
    </footer>
  );
}
