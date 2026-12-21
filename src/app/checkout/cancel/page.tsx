"use client";

import Link from "next/link";
import { XCircle, ShoppingCart, ArrowLeft } from "lucide-react";

export default function CheckoutCancelPage() {
  return (
    <main className="container-pm flex min-h-[75vh] items-center justify-center py-16">
      <div className="pm-card w-full max-w-lg p-8 text-center">
        <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full bg-red-500/10">
          <XCircle size={48} className="text-red-500" />
        </div>

        <h1 className="text-3xl font-extrabold">
          Checkout Cancelled
        </h1>

        <p className="pm-muted mt-3 leading-7">
          You cancelled the Stripe checkout process.
          No successful payment has been confirmed.
          Your cart items are still available, so you can
          return whenever you are ready.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/dashboard/buyer/cart"
            className="pm-button flex flex-1 items-center justify-center gap-2"
          >
            <ShoppingCart size={18} />
            Return to Cart
          </Link>

          <Link
            href="/explore"
            className="pm-outline flex flex-1 items-center justify-center gap-2"
          >
            <ArrowLeft size={18} />
            Continue Shopping
          </Link>
        </div>

        <p className="pm-muted mt-6 text-xs">
          If you were charged, please contact support with your
          payment details.
        </p>
      </div>
    </main>
  );
}