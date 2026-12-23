"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ShoppingBag,
  Package,
  Loader2,
  AlertCircle,
  Clock,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const MAX_RETRIES = 5;
const RETRY_DELAY = 2000;

interface VerificationResult {
  success: boolean;
  payment?: {
    orderId: string;
    orderNumber: string;
    amount: number;
    currency: string;
    status: string;
    fulfillmentStatus: string;
    stripePaymentStatus: string;
    isVerified: boolean;
  };
  message?: string;
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function verifyPayment() {
      if (!sessionId) {
        setError("Stripe checkout session ID was not found.");
        setLoading(false);
        return;
      }

      try {
        const tokenResponse = await authClient.token();
        const token = tokenResponse.data?.token;

        if (!token) {
          throw new Error("Please log in to verify your payment.");
        }

        for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
          if (!active) return;

          const response = await fetch(
            `${API_URL}/api/payments/verify-session?session_id=${encodeURIComponent(
              sessionId
            )}`,
            {
              method: "GET",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
              credentials: "include",
              cache: "no-store",
            }
          );

          const data: VerificationResult = await response.json();

          if (!response.ok || !data.success) {
            throw new Error(
              data.message || "Payment verification failed."
            );
          }

          if (!active) return;

          setResult(data);

          if (data.payment?.isVerified === true) {
            break;
          }

          if (attempt < MAX_RETRIES) {
            await new Promise((resolve) =>
              setTimeout(resolve, RETRY_DELAY)
            );
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to verify payment."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    verifyPayment();

    return () => {
      active = false;
    };
  }, [sessionId]);

  if (loading) {
    return (
      <div className="pm-card w-full max-w-lg p-8 text-center">
        <Loader2
          size={48}
          className="mx-auto animate-spin text-primary"
        />
        <h1 className="mt-5 text-2xl font-bold">
          Verifying Your Payment
        </h1>
        <p className="pm-muted mt-3">
          Please wait while we verify your Stripe transaction.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pm-card w-full max-w-lg p-8 text-center">
        <AlertCircle
          size={48}
          className="mx-auto text-red-500"
        />
        <h1 className="mt-5 text-2xl font-bold">
          Verification Failed
        </h1>
        <p className="pm-muted mt-3">{error}</p>

        <Link
          href="/dashboard/buyer/orders"
          className="pm-button mt-8 inline-flex items-center justify-center gap-2"
        >
          <Package size={18} />
          View My Orders
        </Link>
      </div>
    );
  }

  const payment = result?.payment;
  const verified = payment?.isVerified === true;

  return (
    <div className="pm-card w-full max-w-lg p-8 text-center">
      {verified ? (
        <>
          <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full bg-green-500/10">
            <CheckCircle2 size={48} className="text-green-500" />
          </div>

          <h1 className="text-3xl font-extrabold">
            Payment Successful!
          </h1>

          <p className="pm-muted mt-3 leading-7">
            Thank you for shopping with PixelMart. Your payment
            has been verified successfully.
          </p>
        </>
      ) : (
        <>
          <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full bg-yellow-500/10">
            <Clock size={48} className="text-yellow-500" />
          </div>

          <h1 className="text-3xl font-extrabold">
            Payment Processing
          </h1>

          <p className="pm-muted mt-3 leading-7">
            Your Stripe payment is not fully confirmed in our
            system yet. Please check your orders again shortly.
          </p>
        </>
      )}

      {payment && (
        <div className="mt-6 rounded-xl border p-4 text-left">
          <div className="flex justify-between gap-3 py-2">
            <span className="pm-muted">Order Number</span>
            <span className="font-semibold">
              {payment.orderNumber}
            </span>
          </div>

          <div className="flex justify-between gap-3 py-2">
            <span className="pm-muted">Amount</span>
            <span className="font-semibold">
              {payment.currency.toUpperCase()}{" "}
              {payment.amount.toFixed(2)}
            </span>
          </div>

          <div className="flex justify-between gap-3 py-2">
            <span className="pm-muted">Payment Status</span>
            <span className="font-semibold">
              {payment.status}
            </span>
          </div>

          <div className="flex justify-between gap-3 py-2">
            <span className="pm-muted">Fulfillment</span>
            <span className="font-semibold">
              {payment.fulfillmentStatus}
            </span>
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/dashboard/buyer/orders"
          className="pm-button flex flex-1 items-center justify-center gap-2"
        >
          <Package size={18} />
          View My Orders
        </Link>

        <Link
          href="/explore"
          className="pm-outline flex flex-1 items-center justify-center gap-2"
        >
          <ShoppingBag size={18} />
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <main className="container-pm flex min-h-[75vh] items-center justify-center py-16">
      <Suspense
        fallback={
          <div className="pm-card p-8 text-center">
            <Loader2 className="mx-auto animate-spin" size={40} />
            <p className="pm-muted mt-4">Loading...</p>
          </div>
        }
      >
        <SuccessContent />
      </Suspense>
    </main>
  );
}