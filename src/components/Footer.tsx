import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#151515] text-gray-400">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">

        {/* Brand */}
        <div>
          <Link href="/" className="mb-5 inline-flex items-center">
            <Image
              src="/pixelmart-logo.png"
              alt="PixelMart"
              width={150}
              height={42}
              className="h-9 w-auto object-contain"
            />
          </Link>

          <p className="max-w-xs text-sm leading-7">
            Curated multi-vendor digital marketplace for UI kits,
            templates, code assets, and creative resources.
          </p>
        </div>

        {/* Marketplace */}
        <div>
          <h3 className="mb-5 font-semibold text-white">
            Marketplace
          </h3>

          <ul className="space-y-3 text-sm">
            <li>
              <Link href="/explore" className="hover:text-white">
                Explore Products
              </Link>
            </li>
            <li>
              <Link href="/become-a-seller" className="hover:text-white">
                Become a Seller
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        {/* Legal */}
        <div>
          <h3 className="mb-5 font-semibold text-white">
            Legal
          </h3>

          <ul className="space-y-3 text-sm">
            <li>
              <Link href="/privacy-policy" className="hover:text-white">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white">
                Terms & Conditions
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-5 font-semibold text-white">
            Contact
          </h3>

          <ul className="space-y-3 text-sm">
            <li>
              <a href="mailto:support@pixelmart.dev" className="hover:text-white">
                support@pixelmart.dev
              </a>
            </li>
            <li>Dhaka, Bangladesh</li>
            <li className="flex gap-4">
              <a href="#" className="hover:text-white">
                GitHub
              </a>
              <a href="#" className="hover:text-white">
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