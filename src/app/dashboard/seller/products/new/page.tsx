"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import {
  UploadCloud,
  File,
  X,
  Loader2,
  RefreshCw,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Category {
  _id: string;
  name: string;
  slug: string;
  isActive: boolean;
}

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
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      setCategoriesLoading(true);
      setCategoriesError("");

      const response = await fetch(`${API_URL}/api/categories`, {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load categories");
      }

      const activeCategories: Category[] = result.categories || [];

      setCategories(activeCategories);

      setForm((previous) => ({
        ...previous,
        category: activeCategories.some(
          (category) => category.name === previous.category
        )
          ? previous.category
          : "",
      }));
    } catch (error) {
      setCategoriesError(
        error instanceof Error
          ? error.message
          : "Failed to load categories"
      );
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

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

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size > 100 * 1024 * 1024) {
      toast.error("Maximum file size is 100 MB.");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    if (!form.category) {
      toast.error("Please select an active category.");
      return;
    }

    if (Number(form.price) <= 0 || Number(form.stock) < 0) {
      toast.error("Please enter valid price and stock.");
      return;
    }

    if (!selectedFile) {
      toast.error("Please select your digital product file.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error("Authentication failed. Please login again.");
      }

      const headers = {
        Authorization: `Bearer ${data.token}`,
      };

      // Step 1: Create Product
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

      const productResponse = await fetch(`${API_URL}/api/products`, {
        method: "POST",
        headers: {
          ...headers,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(productData),
      });

      const productResult = await productResponse.json();

      if (!productResponse.ok || !productResult.success) {
        throw new Error(
          productResult.message || "Product creation failed."
        );
      }

      const productId = productResult.product?._id;

      if (!productId) {
        throw new Error("Product created but product ID was not returned.");
      }

      // Step 2: Upload Private Digital File
      const uploadResponse = await fetch(
        `${API_URL}/api/downloads/upload/${productId}`,
        {
          method: "POST",
          headers: {
            ...headers,
            "Content-Type": "application/octet-stream",
            "x-file-name": selectedFile.name,
          },
          body: selectedFile,
        }
      );

      const uploadResult = await uploadResponse.json();

      if (!uploadResponse.ok || !uploadResult.success) {
        throw new Error(
          uploadResult.message ||
            "Product created, but digital file upload failed."
        );
      }

      toast.success(
        "Product and digital file submitted successfully!"
      );

      setForm(initialForm);
      setSelectedFile(null);

      router.push("/dashboard/seller/products");
      router.refresh();
    } catch (error) {
      console.error("Product submission error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-900";

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Add New Product</h1>
        <p className="mt-2 pm-muted">
          Add your digital product and upload its private download file.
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
            placeholder="Describe your digital product"
            rows={4}
            required
          />
        </div>

        {/* Dynamic Category Selection */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="font-semibold">Category</label>

            <button
              type="button"
              onClick={loadCategories}
              disabled={categoriesLoading}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 disabled:opacity-50"
            >
              <RefreshCw
                size={13}
                className={categoriesLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className={inputClass}
            required
            disabled={categoriesLoading || categories.length === 0}
          >
            <option value="">
              {categoriesLoading
                ? "Loading categories..."
                : categories.length === 0
                  ? "No active categories available"
                  : "Select category"}
            </option>

            {categories.map((category) => (
              <option key={category._id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>

          {categoriesError && (
            <p className="mt-2 text-sm text-red-500">
              {categoriesError}
            </p>
          )}

          {!categoriesLoading &&
            !categoriesError &&
            categories.length === 0 && (
              <p className="mt-2 text-sm text-amber-600">
                No active categories found. Please contact the Admin.
              </p>
            )}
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
            placeholder="design, template, digital"
          />
        </div>

        {/* Private Digital File */}
        <div className="rounded-xl border-2 border-dashed border-blue-300 bg-blue-50 p-6 dark:border-blue-900 dark:bg-blue-950/20">
          <div className="flex items-center gap-3">
            <UploadCloud className="text-blue-500" size={28} />
            <div>
              <h3 className="font-bold">Digital Product File</h3>
              <p className="text-sm pm-muted">
                Upload the file buyers will receive after payment.
              </p>
            </div>
          </div>

          <input
            id="digital-file"
            type="file"
            onChange={handleFileChange}
            className="mt-4 block w-full text-sm"
            required
          />

          {selectedFile && (
            <div className="mt-4 flex items-center justify-between rounded-lg bg-white p-3 dark:bg-gray-900">
              <div className="flex min-w-0 items-center gap-2">
                <File size={20} className="shrink-0 text-blue-500" />
                <span className="truncate text-sm font-medium">
                  {selectedFile.name}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);

                  const input = document.getElementById(
                    "digital-file"
                  ) as HTMLInputElement | null;

                  if (input) input.value = "";
                }}
                className="text-red-500"
              >
                <X size={18} />
              </button>
            </div>
          )}

          <p className="mt-3 text-xs text-gray-500">
            Maximum file size: 100 MB. Files are stored privately.
          </p>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-300">
          Your product will remain Pending until an Admin approves it.
        </div>

        <button
          type="submit"
          disabled={
            loading ||
            categoriesLoading ||
            categories.length === 0
          }
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <Loader2 size={18} className="animate-spin" />}
          {loading ? "Submitting Product..." : "Submit Product"}
        </button>
      </form>
    </div>
  );
}