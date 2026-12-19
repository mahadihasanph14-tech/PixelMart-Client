"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
        image: image.trim() || undefined,
        callbackURL: "/dashboard",
      });

      if (error) {
        setError(error.message || "Registration failed.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    setGoogleLoading(true);
    setError("");

    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
    } catch {
      setError("Google registration failed. Please try again.");
      setGoogleLoading(false);
    }
  };

  return (
    <>
      <SiteHeader />

      <main className="container-pm grid min-h-[75vh] place-items-center py-12">
        <div className="pm-card w-full max-w-md p-8">
          <h1 className="text-3xl font-black">Create your account</h1>

          <p className="mt-2 text-sm pm-muted">
            New accounts are assigned the Buyer role.
          </p>

          {error && (
            <div className="mt-5 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="mt-7 space-y-4">
            <label className="block text-sm font-semibold">
              Full name
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="pm-outline mt-2 w-full"
                placeholder="Your name"
              />
            </label>

            <label className="block text-sm font-semibold">
              Email
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pm-outline mt-2 w-full"
                placeholder="you@example.com"
              />
            </label>

            <label className="block text-sm font-semibold">
              Profile photo URL
              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="pm-outline mt-2 w-full"
                placeholder="https://..."
              />
            </label>

            <label className="block text-sm font-semibold">
              Password
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pm-outline mt-2 w-full"
                placeholder="At least 6 characters"
              />
            </label>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="pm-button w-full disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-300" />
            <span className="text-xs pm-muted">OR CONTINUE WITH</span>
            <div className="h-px flex-1 bg-gray-300" />
          </div>

          <button
            type="button"
            onClick={handleGoogleRegister}
            disabled={loading || googleLoading}
            className="pm-outline flex w-full items-center justify-center gap-3 disabled:opacity-60"
          >
            <span className="text-lg font-bold">G</span>
            {googleLoading ? "Connecting..." : "Continue with Google"}
          </button>

          <p className="mt-5 text-sm pm-muted">
            Already registered?{" "}
            <Link className="font-bold text-blue-500" href="/login">
              Login
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}