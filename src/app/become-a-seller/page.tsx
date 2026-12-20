"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import {
  Store,
  Send,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Application {
  _id: string;
  storeName: string;
  category: string;
  status: "Pending" | "Approved" | "Rejected";
  adminNote?: string;
  createdAt: string;
}

const initialForm = {
  storeName: "",
  storeDescription: "",
  category: "",
  phone: "",
  experience: "",
  reason: "",
};

export default function BecomeSellerPage() {
  const [form, setForm] = useState(initialForm);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [token, setToken] = useState("");

  async function getToken() {
    const result: any = await authClient.token();
    return result?.data?.token || "";
  }

  async function loadApplications(authToken: string) {
    try {
      const response = await fetch(
        `${API_URL}/api/seller-applications/my`,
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
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function initialize() {
      try {
        const authToken = await getToken();

        if (!authToken) {
          setError("Please login to apply for a seller account.");
          setLoading(false);
          return;
        }

        setToken(authToken);
        await loadApplications(authToken);
      } catch {
        setError("Unable to verify your login. Please login again.");
        setLoading(false);
      }
    }

    initialize();
  }, []);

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

    setMessage("");
    setError("");

    if (!token) {
      setError("Please login before submitting your application.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        `${API_URL}/api/seller-applications`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to submit application"
        );
      }

      setMessage("Your seller application has been submitted successfully!");
      setForm(initialForm);

      await loadApplications(token);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function getStatusStyle(status: string) {
    if (status === "Approved") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Rejected") {
      return "bg-red-100 text-red-700";
    }

    return "bg-yellow-100 text-yellow-700";
  }

  function StatusIcon({ status }: { status: string }) {
    if (status === "Approved") {
      return <CheckCircle size={18} />;
    }

    if (status === "Rejected") {
      return <XCircle size={18} />;
    }

    return <Clock size={18} />;
  }

  const hasPendingApplication = applications.some(
    (application) => application.status === "Pending"
  );

  const isAlreadySeller = applications.some(
    (application) => application.status === "Approved"
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <div className="mb-8 rounded-2xl bg-gradient-to-r from-slate-950 to-blue-900 p-8 text-white">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-white/10">
            <Store size={30} />
          </div>

          <h1 className="text-3xl font-bold">
            Become a PixelMart Seller
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">
            Start selling your digital products on PixelMart.
            Reach more customers, grow your business and manage
            your products from one dashboard.
          </p>

          <div className="mt-5 flex items-center gap-2 text-sm text-blue-100">
            <ShieldCheck size={18} />
            Every seller application is reviewed by our admin team.
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center rounded-2xl bg-white p-12">
            <Loader2 className="animate-spin text-blue-600" size={30} />
          </div>
        ) : !token ? (
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              Login Required
            </h2>

            <p className="mt-2 text-slate-500">
              Please login to apply for a seller account.
            </p>

            <Link
              href="/login"
              className="mt-5 inline-flex rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Login to Continue
            </Link>
          </div>
        ) : (
          <>
            {applications.length > 0 && (
              <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-xl font-bold text-slate-900">
                  Your Application Status
                </h2>

                <div className="space-y-4">
                  {applications.map((application) => (
                    <div
                      key={application._id}
                      className="rounded-xl border border-slate-200 p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-slate-900">
                            {application.storeName}
                          </h3>

                          <p className="mt-1 text-sm text-slate-500">
                            {application.category}
                          </p>
                        </div>

                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${getStatusStyle(
                            application.status
                          )}`}
                        >
                          <StatusIcon status={application.status} />
                          {application.status}
                        </span>
                      </div>

                      <p className="mt-3 text-xs text-slate-400">
                        Applied on:{" "}
                        {new Date(application.createdAt).toLocaleDateString()}
                      </p>

                      {application.adminNote && (
                        <div className="mt-4 rounded-lg bg-slate-50 p-3">
                          <p className="text-xs font-semibold text-slate-600">
                            Admin Feedback
                          </p>

                          <p className="mt-1 text-sm text-slate-700">
                            {application.adminNote}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {isAlreadySeller ? (
              <div className="rounded-2xl border border-green-200 bg-green-50 p-8 text-center">
                <CheckCircle
                  className="mx-auto text-green-600"
                  size={42}
                />

                <h2 className="mt-4 text-xl font-bold text-green-800">
                  You are already an Approved Seller!
                </h2>

                <p className="mt-2 text-sm text-green-700">
                  Your seller account is ready.
                </p>

                <Link
                  href="/dashboard/seller"
                  className="mt-5 inline-flex rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
                >
                  Go to Seller Dashboard
                </Link>
              </div>
            ) : hasPendingApplication ? (
              <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-6 text-center">
                <Clock
                  className="mx-auto text-yellow-600"
                  size={36}
                />

                <h2 className="mt-3 text-lg font-bold text-yellow-800">
                  Application Under Review
                </h2>

                <p className="mt-2 text-sm text-yellow-700">
                  Your application is pending. Please wait for the
                  admin team to review it.
                </p>
              </div>
            ) : (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-slate-900">
                    Seller Application Form
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    Fill in the information below to apply.
                  </p>
                </div>

                {message && (
                  <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                    {message}
                  </div>
                )}

                {error && (
                  <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Store Name *
                    </label>

                    <input
                      name="storeName"
                      value={form.storeName}
                      onChange={handleChange}
                      required
                      maxLength={100}
                      placeholder="Enter your store name"
                      className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Store Description *
                    </label>

                    <textarea
                      name="storeDescription"
                      value={form.storeDescription}
                      onChange={handleChange}
                      required
                      maxLength={1000}
                      rows={4}
                      placeholder="Describe your store and the products you plan to sell..."
                      className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Product Category *
                    </label>

                    <select
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                    >
                      <option value="">Select a category</option>
                      <option value="Templates">Templates</option>
                      <option value="Graphics & Design">Graphics & Design</option>
                      <option value="UI/UX Design">UI/UX Design</option>
                      <option value="Photography">Photography</option>
                      <option value="Video & Audio">Video & Audio</option>
                      <option value="Software">Software</option>
                      <option value="E-books">E-books</option>
                      <option value="Courses">Courses</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Phone Number *
                    </label>

                    <input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      required
                      type="tel"
                      placeholder="Enter your phone number"
                      className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Selling Experience *
                    </label>

                    <select
                      name="experience"
                      value={form.experience}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                    >
                      <option value="">Select your experience</option>
                      <option value="Beginner">Beginner</option>
                      <option value="Less than 1 year">Less than 1 year</option>
                      <option value="1-3 years">1-3 years</option>
                      <option value="3-5 years">3-5 years</option>
                      <option value="More than 5 years">More than 5 years</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Why do you want to become a seller? *
                    </label>

                    <textarea
                      name="reason"
                      value={form.reason}
                      onChange={handleChange}
                      required
                      maxLength={1000}
                      rows={4}
                      placeholder="Tell us why you want to sell on PixelMart..."
                      className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                    />
                  </div>

                  {error && (
                    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send size={18} />
                        Submit Seller Application
                      </>
                    )}
                  </button>

                  <p className="text-center text-xs text-slate-400">
                    By submitting, you agree to PixelMart's seller policies.
                  </p>
                </form>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}