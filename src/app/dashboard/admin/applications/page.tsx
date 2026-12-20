"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle,
  XCircle,
  Clock,
  Store,
  Loader2,
  Search,
  Eye,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Application {
  _id: string;
  applicantUserId: string;
  name: string;
  email: string;
  storeName: string;
  storeDescription: string;
  category: string;
  phone: string;
  experience: string;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
  adminNote?: string;
  createdAt: string;
}

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<Application | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [token, setToken] = useState("");

  async function loadApplications(authToken: string) {
    try {
      const response = await fetch(
        `${API_URL}/api/seller-applications/admin/all`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load applications");
      }

      setApplications(result.applications || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load applications"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function initialize() {
      try {
        const result: any = await authClient.token();
        const authToken = result?.data?.token || "";

        if (!authToken) {
          setError("Please login as Admin.");
          setLoading(false);
          return;
        }

        setToken(authToken);
        await loadApplications(authToken);
      } catch {
        setError("Unable to verify your login.");
        setLoading(false);
      }
    }

    initialize();
  }, []);

  async function handleReview(
    application: Application,
    status: "Approved" | "Rejected"
  ) {
    const confirmation = window.confirm(
      `Are you sure you want to ${status.toLowerCase()} ${application.storeName}?`
    );

    if (!confirmation) return;

    setProcessing(application._id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/api/seller-applications/admin/${application._id}/review`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status,
            adminNote,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to review application");
      }

      setSuccess(
        `${application.storeName} application ${status.toLowerCase()} successfully.`
      );

      setSelected(null);
      setAdminNote("");

      await loadApplications(token);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setProcessing("");
    }
  }

  const filteredApplications = applications.filter((application) => {
    const matchesSearch =
      application.storeName.toLowerCase().includes(search.toLowerCase()) ||
      application.name.toLowerCase().includes(search.toLowerCase()) ||
      application.email.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || application.status === filter;

    return matchesSearch && matchesFilter;
  });

  const pending = applications.filter(
    (item) => item.status === "Pending"
  ).length;

  const approved = applications.filter(
    (item) => item.status === "Approved"
  ).length;

  const rejected = applications.filter(
    (item) => item.status === "Rejected"
  ).length;

  function statusStyle(status: string) {
    if (status === "Approved") return "bg-green-100 text-green-700";
    if (status === "Rejected") return "bg-red-100 text-red-700";
    return "bg-yellow-100 text-yellow-700";
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={35} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Seller Applications
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review and manage seller registration requests.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-3">
            <Clock className="text-yellow-600" />
            <span className="text-sm text-slate-500">Pending</span>
          </div>
          <p className="mt-3 text-3xl font-bold">{pending}</p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-3">
            <CheckCircle className="text-green-600" />
            <span className="text-sm text-slate-500">Approved</span>
          </div>
          <p className="mt-3 text-3xl font-bold">{approved}</p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-3">
            <XCircle className="text-red-600" />
            <span className="text-sm text-slate-500">Rejected</span>
          </div>
          <p className="mt-3 text-3xl font-bold">{rejected}</p>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-5">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-3 text-slate-400"
              size={18}
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search store, applicant or email..."
              className="w-full rounded-lg border py-2.5 pl-10 pr-4 outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border px-4 py-2.5 outline-none"
          >
            <option value="All">All Applications</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {filteredApplications.length === 0 ? (
          <div className="py-12 text-center">
            <Store className="mx-auto text-slate-300" size={40} />
            <p className="mt-3 text-slate-500">
              No seller applications found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead>
                <tr className="border-b text-xs uppercase text-slate-500">
                  <th className="px-4 py-3">Store</th>
                  <th className="px-4 py-3">Applicant</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredApplications.map((application) => (
                  <tr key={application._id} className="border-b last:border-0">
                    <td className="px-4 py-4 font-semibold text-slate-800">
                      {application.storeName}
                    </td>

                    <td className="px-4 py-4">
                      <p className="text-sm font-medium">
                        {application.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {application.email}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-sm">
                      {application.category}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-500">
                      {new Date(application.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                          application.status
                        )}`}
                      >
                        {application.status}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <button
                        onClick={() => {
                          setSelected(application);
                          setAdminNote(application.adminNote || "");
                        }}
                        className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-slate-50"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                Application Details
              </h2>

              <button
                onClick={() => setSelected(null)}
                className="text-2xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Applicant</p>
                <p className="mt-1 font-semibold">{selected.name}</p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="mt-1 font-semibold">{selected.email}</p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Store Name</p>
                <p className="mt-1 font-semibold">{selected.storeName}</p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Category</p>
                <p className="mt-1 font-semibold">{selected.category}</p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Phone</p>
                <p className="mt-1 font-semibold">{selected.phone}</p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Experience</p>
                <p className="mt-1 font-semibold">{selected.experience}</p>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-xs text-slate-500">Store Description</p>
              <p className="mt-1 rounded-lg bg-slate-50 p-3 text-sm">
                {selected.storeDescription}
              </p>
            </div>

            <div className="mt-4">
              <p className="text-xs text-slate-500">
                Why do they want to become a seller?
              </p>
              <p className="mt-1 rounded-lg bg-slate-50 p-3 text-sm">
                {selected.reason}
              </p>
            </div>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold">
                Admin Note
              </label>

              <textarea
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                rows={3}
                disabled={selected.status !== "Pending"}
                placeholder="Write feedback for the applicant..."
                className="w-full rounded-lg border p-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
              />
            </div>

            {selected.status === "Pending" ? (
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  disabled={processing === selected._id}
                  onClick={() => handleReview(selected, "Approved")}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                >
                  {processing === selected._id ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <CheckCircle size={18} />
                  )}
                  Approve Application
                </button>

                <button
                  disabled={processing === selected._id}
                  onClick={() => handleReview(selected, "Rejected")}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  <XCircle size={18} />
                  Reject Application
                </button>
              </div>
            ) : (
              <div className="mt-6 rounded-lg bg-slate-50 p-3 text-center text-sm text-slate-600">
                This application has already been reviewed.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}