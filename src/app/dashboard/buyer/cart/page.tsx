"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface CartItem {
  productId: string;
  quantity: number;
  product: {
    name: string;
    image: string;
    price: number;
    stock: number;
    status: string;
    sellerId: string;
  } | null;
  available: boolean;
  itemTotal: number;
}

interface CartData {
  items: CartItem[];
  subtotal: number;
  totalItems: number;
  itemCount: number;
}

interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export default function BuyerCartPage() {
  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState("");

  const [shipping, setShipping] = useState<ShippingAddress>({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    country: "Bangladesh",
  });

  async function getToken() {
    const result: any = await authClient.token();

    const token =
      typeof result === "string"
        ? result
        : result?.data?.token || result?.token;

    if (!token) {
      throw new Error("Please login again");
    }

    return token;
  }

  async function apiRequest(
    endpoint: string,
    options: RequestInit = {}
  ) {
    const token = await getToken();

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Something went wrong");
    }

    return result;
  }

  async function loadCart() {
    try {
      setLoading(true);

      const result = await apiRequest("/api/cart");

      setCart(result.cart);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Unable to load cart"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCart();
  }, []);

  async function updateQuantity(
    productId: string,
    quantity: number
  ) {
    try {
      await apiRequest(`/api/cart/items/${productId}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity }),
      });

      await loadCart();
      setDiscount(0);
      setCouponMessage("");
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "Update failed"
      );
    }
  }

  async function removeItem(productId: string) {
    try {
      await apiRequest(`/api/cart/items/${productId}`, {
        method: "DELETE",
      });

      await loadCart();
      setDiscount(0);
      setCouponMessage("");
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "Remove failed"
      );
    }
  }

  async function clearCart() {
    if (!confirm("Are you sure you want to clear your cart?")) {
      return;
    }

    try {
      await apiRequest("/api/cart", {
        method: "DELETE",
      });

      setDiscount(0);
      setCouponCode("");
      setCouponMessage("");
      await loadCart();
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "Clear failed"
      );
    }
  }

  async function applyCoupon() {
    if (!couponCode.trim() || !cart) {
      setCouponMessage("Enter a coupon code");
      return;
    }

    try {
      const result = await apiRequest("/api/coupons/validate", {
        method: "POST",
        body: JSON.stringify({
          code: couponCode,
          subtotal: cart.subtotal,
        }),
      });

      setDiscount(result.discountAmount);
      setCouponMessage("Coupon applied successfully!");
    } catch (error) {
      setDiscount(0);
      setCouponMessage(
        error instanceof Error ? error.message : "Invalid coupon"
      );
    }
  }

  function updateShipping(
    field: keyof ShippingAddress,
    value: string
  ) {
    setShipping((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function proceedToCheckout() {
    if (!cart || cart.items.length === 0) {
      alert("Your cart is empty");
      return;
    }

    if (cart.items.some((item) => !item.available)) {
      alert("Please remove unavailable products before checkout");
      return;
    }

    const requiredFields = Object.values(shipping);

    if (requiredFields.some((value) => !value.trim())) {
      alert("Please complete your shipping address");
      return;
    }

    try {
      setProcessing(true);

      const result = await apiRequest(
        "/api/payments/checkout-session",
        {
          method: "POST",
          body: JSON.stringify({
            shippingAddress: shipping,
            couponCode: couponCode.trim() || undefined,
          }),
        }
      );

      if (!result.checkoutUrl) {
        throw new Error("Stripe checkout URL was not returned");
      }

      window.location.href = result.checkoutUrl;
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Unable to start checkout"
      );

      setProcessing(false);
    }
  }

  const total = Math.max(
    0,
    (cart?.subtotal || 0) - discount
  );

  if (loading) {
    return (
      <div className="p-8 text-center">
        Loading your cart...
      </div>
    );
  }

  return (
    <div className="space-y-8 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Shopping Cart</h1>
          <p className="mt-2 text-gray-500">
            Review your products and complete your purchase.
          </p>
        </div>

        {cart && cart.items.length > 0 && (
          <button
            onClick={clearCart}
            className="rounded-lg border border-red-500 px-4 py-2 text-red-500 hover:bg-red-50"
          >
            Clear Cart
          </button>
        )}
      </div>

      {!cart || cart.items.length === 0 ? (
        <div className="rounded-xl border p-12 text-center">
          <div className="mb-4 text-5xl">🛒</div>
          <h2 className="text-xl font-semibold">
            Your cart is empty
          </h2>
          <p className="mt-2 text-gray-500">
            Explore products and add something to your cart.
          </p>

          <a
            href="/explore"
            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
          >
            Explore Products
          </a>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-2">
            {cart.items.map((item) => (
              <div
                key={item.productId}
                className="flex flex-wrap items-center gap-4 rounded-xl border p-4"
              >
                <img
                  src={
                    item.product?.image ||
                    "/placeholder.png"
                  }
                  alt={item.product?.name || "Product"}
                  className="h-24 w-24 rounded-lg object-cover"
                />

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">
                    {item.product?.name || "Unavailable Product"}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    ${item.product?.price.toFixed(2) || "0.00"}
                  </p>

                  {!item.available && (
                    <p className="mt-1 text-sm text-red-500">
                      Product unavailable or insufficient stock
                    </p>
                  )}

                  <div className="mt-3 flex items-center gap-3">
                    <button
                      disabled={
                        item.quantity <= 1 || !item.available
                      }
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.quantity - 1
                        )
                      }
                      className="rounded border px-3 py-1 disabled:opacity-40"
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      disabled={
                        !item.available ||
                        item.quantity >= (item.product?.stock || 0)
                      }
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.quantity + 1
                        )
                      }
                      className="rounded border px-3 py-1 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-bold">
                    ${item.itemTotal.toFixed(2)}
                  </p>

                  <button
                    onClick={() => removeItem(item.productId)}
                    className="mt-3 text-sm text-red-500 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout Section */}
          <div className="space-y-5">
            <div className="rounded-xl border p-5">
              <h2 className="mb-4 text-xl font-bold">
                Order Summary
              </h2>

              <div className="flex justify-between py-2">
                <span>Items</span>
                <span>{cart.totalItems}</span>
              </div>

              <div className="flex justify-between py-2">
                <span>Subtotal</span>
                <span>${cart.subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between py-2">
                <span>Discount</span>
                <span className="text-green-600">
                  -${discount.toFixed(2)}
                </span>
              </div>

              <div className="mt-3 flex justify-between border-t pt-4 text-lg font-bold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Coupon */}
            <div className="rounded-xl border p-5">
              <h3 className="mb-3 font-semibold">
                Apply Coupon
              </h3>

              <div className="flex gap-2">
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Coupon code"
                  className="min-w-0 flex-1 rounded-lg border px-3 py-2"
                />

                <button
                  onClick={applyCoupon}
                  className="rounded-lg bg-gray-900 px-4 py-2 text-white"
                >
                  Apply
                </button>
              </div>

              {couponMessage && (
                <p className="mt-2 text-sm text-gray-500">
                  {couponMessage}
                </p>
              )}
            </div>

            {/* Shipping Address */}
            <div className="space-y-3 rounded-xl border p-5">
              <h3 className="font-semibold">
                Shipping Information
              </h3>

              {(
                [
                  ["fullName", "Full Name"],
                  ["phone", "Phone Number"],
                  ["address", "Address"],
                  ["city", "City"],
                  ["postalCode", "Postal Code"],
                  ["country", "Country"],
                ] as const
              ).map(([field, label]) => (
                <input
                  key={field}
                  value={shipping[field]}
                  onChange={(e) =>
                    updateShipping(field, e.target.value)
                  }
                  placeholder={label}
                  className="w-full rounded-lg border px-3 py-2"
                />
              ))}
            </div>

            <button
              onClick={proceedToCheckout}
              disabled={
                processing ||
                cart.items.some((item) => !item.available)
              }
              className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {processing
                ? "Redirecting to Stripe..."
                : "Proceed to Secure Checkout"}
            </button>

            <p className="text-center text-xs text-gray-500">
              Secure payment powered by Stripe.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}