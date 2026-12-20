"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Product = {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  image?: string;
  tags?: string[];
  status: string;
  hasDigitalFile?: boolean;
  fileName?: string;
};

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();

  const productId = params.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  async function getToken() {
    const result = await authClient.token();
    return result.data?.token;
  }

  async function loadProduct() {
    try {
      const token = await getToken();

      if (!token) {
        toast.error("Please login first");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/products/seller`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load products");
      }

      const products: Product[] =
        data.items || data.products || [];

      const found = products.find(
        (item) => item._id === productId
      );

      if (!found) {
        toast.error("Product not found");
        return;
      }

      setProduct(found);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (productId) {
      loadProduct();
    }
  }, [productId]);

  function updateField(
    field: keyof Product,
    value: string | number
  ) {
    setProduct((previous) =>
      previous
        ? {
            ...previous,
            [field]: value,
          }
        : previous
    );
  }

  async function handleUpdate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!product) return;

    try {
      setSaving(true);

      const token = await getToken();

      if (!token) {
        toast.error("Please login first");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/products/${productId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: product.name,
            description: product.description,
            category: product.category,
            price: Number(product.price),
            stock: Number(product.stock),
            image: product.image || "",
            tags: product.tags || [],
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Product update failed");
      }

      toast.success("Product updated successfully");
      router.push("/dashboard/seller/products");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleFileUpload() {
    if (!selectedFile || !product) {
      toast.error("Please select a file first");
      return;
    }

    if (selectedFile.size > 100 * 1024 * 1024) {
      toast.error("File size cannot exceed 100MB");
      return;
    }

    try {
      setUploading(true);

      const token = await getToken();

      if (!token) {
        toast.error("Please login first");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/downloads/upload/${productId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/octet-stream",
            "x-file-name": encodeURIComponent(selectedFile.name),
          },
          body: selectedFile,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "File upload failed");
      }

      toast.success("Digital file uploaded successfully");

      setSelectedFile(null);
      await loadProduct();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "File upload failed"
      );
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center text-muted-foreground">
        Loading product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Product Not Found</h1>
        <Link
          href="/dashboard/seller/products"
          className="text-primary underline"
        >
          Back to My Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/seller/products"
          className="text-sm text-primary hover:underline"
        >
          ← Back to My Products
        </Link>

        <h1 className="mt-3 text-2xl font-bold">Edit Product</h1>

        <p className="text-sm text-muted-foreground">
          Update your product information and digital file.
        </p>
      </div>

      <form
        onSubmit={handleUpdate}
        className="space-y-5 rounded-xl border bg-card p-6"
      >
        <h2 className="text-lg font-semibold">
          Product Information
        </h2>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Product Name
          </label>

          <input
            required
            value={product.name}
            onChange={(e) => updateField("name", e.target.value)}
            className="w-full rounded-lg border bg-background px-4 py-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Description
          </label>

          <textarea
            required
            rows={5}
            value={product.description}
            onChange={(e) =>
              updateField("description", e.target.value)
            }
            className="w-full rounded-lg border bg-background px-4 py-3 text-sm"
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Category
            </label>

            <input
              required
              value={product.category}
              onChange={(e) =>
                updateField("category", e.target.value)
              }
              className="w-full rounded-lg border bg-background px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Price (USD)
            </label>

            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={product.price}
              onChange={(e) =>
                updateField("price", Number(e.target.value))
              }
              className="w-full rounded-lg border bg-background px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Stock
            </label>

            <input
              type="number"
              required
              min="0"
              value={product.stock}
              onChange={(e) =>
                updateField("stock", Number(e.target.value))
              }
              className="w-full rounded-lg border bg-background px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Product Image URL
            </label>

            <input
              type="url"
              value={product.image || ""}
              onChange={(e) =>
                updateField("image", e.target.value)
              }
              className="w-full rounded-lg border bg-background px-4 py-3 text-sm"
              placeholder="https://example.com/image.jpg"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Tags (comma separated)
          </label>

          <input
            value={(product.tags || []).join(", ")}
            onChange={(e) =>
              setProduct({
                ...product,
                tags: e.target.value
                  .split(",")
                  .map((tag) => tag.trim())
                  .filter(Boolean),
              })
            }
            className="w-full rounded-lg border bg-background px-4 py-3 text-sm"
            placeholder="design, template, digital"
          />
        </div>

        <div className="rounded-lg bg-muted p-4 text-sm">
          <p>
            Current Status:{" "}
            <span className="font-semibold">
              {product.status}
            </span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Product approval may be required again after certain changes.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground disabled:opacity-60"
        >
          {saving ? "Updating..." : "Save Product Changes"}
        </button>
      </form>

      <div className="space-y-5 rounded-xl border bg-card p-6">
        <div>
          <h2 className="text-lg font-semibold">
            Digital Product File
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Upload the downloadable file buyers receive after payment.
            Maximum file size: 100MB.
          </p>
        </div>

        <div className="rounded-lg border border-dashed p-5">
          <p className="mb-2 text-sm font-medium">
            Current File
          </p>

          {product.hasDigitalFile ? (
            <p className="text-sm text-green-600">
              ✓ {product.fileName || "Digital file uploaded"}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              No digital file uploaded yet.
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Select New Digital File
          </label>

          <input
            type="file"
            onChange={(e) =>
              setSelectedFile(e.target.files?.[0] || null)
            }
            className="w-full rounded-lg border bg-background p-3 text-sm"
          />

          {selectedFile && (
            <p className="mt-2 text-sm text-muted-foreground">
              Selected: {selectedFile.name} (
              {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleFileUpload}
          disabled={!selectedFile || uploading}
          className="w-full rounded-lg border border-primary px-5 py-3 font-semibold text-primary transition hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {uploading
            ? "Uploading File..."
            : product.hasDigitalFile
              ? "Replace Digital File"
              : "Upload Digital File"}
        </button>
      </div>
    </div>
  );
}