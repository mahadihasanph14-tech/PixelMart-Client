"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, File, RefreshCw, Package } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type DownloadProduct = {
  productId: string;
  productName: string;
  image: string;
  fileName: string;
  available: boolean;
};

type DownloadHistory = {
  _id: string;
  productId: string;
  productName: string;
  fileName: string;
  downloadedAt: string;
};

export default function BuyerDownloadsPage() {
  const [products, setProducts] = useState<DownloadProduct[]>([]);
  const [history, setHistory] = useState<DownloadHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState("");

  const getToken = useCallback(async () => {
    const result = await authClient.token();
    return result.data?.token;
  }, []);

  const loadDownloads = useCallback(async () => {
    try {
      setLoading(true);

      const token = await getToken();

      if (!token) {
        throw new Error("Please login again.");
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [productsResponse, historyResponse] = await Promise.all([
        fetch(`${API_URL}/api/downloads`, {
          headers,
          cache: "no-store",
        }),
        fetch(`${API_URL}/api/downloads/history`, {
          headers,
          cache: "no-store",
        }),
      ]);

      const productsResult = await productsResponse.json();
      const historyResult = await historyResponse.json();

      if (!productsResponse.ok) {
        throw new Error(
          productsResult.message || "Could not load downloads."
        );
      }

      if (!historyResponse.ok) {
        throw new Error(
          historyResult.message || "Could not load download history."
        );
      }

      setProducts(productsResult.data || []);
      setHistory(historyResult.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    loadDownloads();
  }, [loadDownloads]);

  async function handleDownload(product: DownloadProduct) {
    if (downloadingId) return;

    try {
      setDownloadingId(product.productId);

      const token = await getToken();

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `${API_URL}/api/downloads/${product.productId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));

        throw new Error(
          result.message || "Download failed."
        );
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = product.fileName || "pixelmart-download";
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(objectUrl);

      toast.success("Download started.");

      await loadDownloads();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Download failed."
      );
    } finally {
      setDownloadingId("");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black">My Downloads</h1>
        <p className="mt-2 pm-muted">
          Access digital products purchased from PixelMart.
        </p>
      </div>

      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold">Available Downloads</h2>

          <button
            onClick={loadDownloads}
            disabled={loading}
            className="pm-outline inline-flex items-center gap-2"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="grid min-h-40 place-items-center">
            <RefreshCw className="animate-spin text-blue-500" size={30} />
          </div>
        ) : products.length === 0 ? (
          <div className="pm-card py-14 text-center">
            <Package className="mx-auto text-blue-500" size={42} />

            <h3 className="mt-4 text-lg font-bold">
              No downloads available
            </h3>

            <p className="mt-2 pm-muted">
              Your purchased digital products will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {products.map((product) => (
              <article
                key={product.productId}
                className="pm-card flex items-center justify-between gap-4 p-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-500">
                    <File size={23} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-bold">
                      {product.productName}
                    </h3>

                    <p className="truncate text-xs pm-muted">
                      {product.fileName}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleDownload(product)}
                  disabled={
                    downloadingId !== "" ||
                    !product.available
                  }
                  className="pm-button inline-flex shrink-0 items-center gap-2"
                >
                  <Download size={16} />

                  {downloadingId === product.productId
                    ? "Downloading..."
                    : "Download"}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-5 text-xl font-bold">Download History</h2>

        {history.length === 0 ? (
          <div className="pm-card p-6 text-center pm-muted">
            No download history yet.
          </div>
        ) : (
          <div className="pm-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4">File</th>
                    <th className="p-4">Downloaded At</th>
                  </tr>
                </thead>

                <tbody>
                  {history.map((item) => (
                    <tr
                      key={item._id}
                      className="border-b last:border-0"
                    >
                      <td className="p-4 font-semibold">
                        {item.productName}
                      </td>

                      <td className="p-4 pm-muted">
                        {item.fileName}
                      </td>

                      <td className="p-4 pm-muted">
                        {new Date(item.downloadedAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}