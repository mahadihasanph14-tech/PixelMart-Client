"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const initialForm = {
  name: "",
  description: "",
  category: "",
  price: "",
  stock: "",
  image: "",
  tags: "",
};

export default function AddProductPage() {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    if (Number(form.price) <= 0 || Number(form.stock) < 0) {
      toast.error("Please enter valid price and stock.");
      return;
    }

    setLoading(true);

    try {
      // Get JWT from Better Auth
      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        toast.error("Authentication failed. Please login again.");
        return;
      }

      const productData = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        price: Number(form.price),
        stock: Number(form.stock),
        image: form.image.trim(),
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      };

      const response = await fetch(`${API_URL}/api/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.token}`,
        },
        body: JSON.stringify(productData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to submit product"
        );
      }

      toast.success(
        "Product submitted successfully! Waiting for admin approval."
      );

      setForm(initialForm);

      setTimeout(() => {
        router.push("/dashboard/seller/products");
      }, 1200);
    } catch (error) {
      console.error("Product submission error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100 dark:border-gray-700 dark:bg-gray-900 dark:focus:ring-orange-950";

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Add New Product</h1>

        <p className="mt-2 pm-muted">
          Add a new product to your PixelMart store.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
      >
        <div>
          <label className="mb-2 block font-semibold">
            Product Name
          </label>

          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className={inputClass}
            placeholder="Enter product name"
            required
            maxLength={120}
          />
        </div>

        <div>
          <label className="mb-2 block font-semibold">
            Description
          </label>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            className={inputClass}
            placeholder="Describe your product"
            rows={4}
            required
          />
        </div>

        <div>
          <label className="mb-2 block font-semibold">
            Category
          </label>

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className={inputClass}
            required
          >
            <option value="">Select category</option>
            <option value="Electronics">Electronics</option>
            <option value="Fashion">Fashion</option>
            <option value="Home">Home & Living</option>
            <option value="Books">Books</option>
            <option value="Others">Others</option>
          </select>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block font-semibold">
              Price (USD)
            </label>

            <input
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              className={inputClass}
              placeholder="Product price"
              required
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">
              Stock
            </label>

            <input
              name="stock"
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={handleChange}
              className={inputClass}
              placeholder="Available quantity"
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block font-semibold">
            Product Image URL
          </label>

          <input
            name="image"
            type="url"
            value={form.image}
            onChange={handleChange}
            className={inputClass}
            placeholder="https://example.com/image.jpg"
          />
        </div>

        <div>
          <label className="mb-2 block font-semibold">
            Tags
          </label>

          <input
            name="tags"
            value={form.tags}
            onChange={handleChange}
            className={inputClass}
            placeholder="electronics, gadget, technology"
          />

          <p className="mt-1 text-sm text-gray-500">
            Separate multiple tags with commas.
          </p>
        </div>

        <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-800 dark:border-orange-900 dark:bg-orange-950/30 dark:text-orange-300">
          Your product will remain Pending until an Admin
          approves it.
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-orange-500 px-5 py-3 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Submitting Product..." : "Submit Product"}
        </button>
      </form>
    </div>
  );
}