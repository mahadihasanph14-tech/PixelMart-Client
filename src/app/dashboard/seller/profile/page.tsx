"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type SellerProfile = {
  name: string;
  email: string;
  image?: string;
  phone?: string;
  bio?: string;
  role?: string;
};

export default function SellerProfilePage() {
  const [profile, setProfile] = useState<SellerProfile>({
    name: "",
    email: "",
    image: "",
    phone: "",
    bio: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function getToken() {
    const result = await authClient.token();
    return result.data?.token;
  }

  async function loadProfile() {
    try {
      const token = await getToken();

      if (!token) {
        toast.error("Please login first");
        return;
      }

      const response = await fetch(`${API_URL}/api/users/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load profile");
      }

      const user = data.user || data.data?.user || data.data || data;

      setProfile({
        name: user.name || "",
        email: user.email || "",
        image: user.image || "",
        phone: user.phone || "",
        bio: user.bio || "",
        role: user.role || "Seller",
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      setSaving(true);

      const token = await getToken();

      if (!token) {
        toast.error("Please login first");
        return;
      }

      const response = await fetch(`${API_URL}/api/users/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profile.name,
          image: profile.image,
          phone: profile.phone,
          bio: profile.bio,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed");
      }

      toast.success("Seller profile updated successfully");
      await loadProfile();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Seller Profile</h1>
          <p className="text-sm text-muted-foreground">
            Manage your seller account.
          </p>
        </div>

        <p className="py-10 text-center text-sm text-muted-foreground">
          Loading profile...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Seller Profile</h1>
        <p className="text-sm text-muted-foreground">
          Manage your seller account information.
        </p>
      </div>

      <div className="mx-auto max-w-3xl rounded-xl border bg-card p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-muted text-xl font-bold">
            {profile.image ? (
              <img
                src={profile.image}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              profile.name?.charAt(0)?.toUpperCase() || "S"
            )}
          </div>

          <div>
            <h2 className="text-lg font-semibold">
              {profile.name || "Seller"}
            </h2>

            <p className="text-sm text-muted-foreground">
              {profile.email}
            </p>

            <span className="mt-1 inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Seller Account
            </span>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Full Name
            </label>

            <input
              type="text"
              required
              value={profile.name}
              onChange={(e) =>
                setProfile({ ...profile, name: e.target.value })
              }
              className="w-full rounded-lg border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
              placeholder="Enter your name"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Email Address
            </label>

            <input
              type="email"
              value={profile.email}
              disabled
              className="w-full cursor-not-allowed rounded-lg border bg-muted px-4 py-3 text-sm"
            />

            <p className="mt-1 text-xs text-muted-foreground">
              Email address cannot be changed here.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Profile Image URL
            </label>

            <input
              type="url"
              value={profile.image || ""}
              onChange={(e) =>
                setProfile({ ...profile, image: e.target.value })
              }
              className="w-full rounded-lg border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
              placeholder="https://example.com/profile.jpg"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Phone Number
            </label>

            <input
              type="tel"
              value={profile.phone || ""}
              onChange={(e) =>
                setProfile({ ...profile, phone: e.target.value })
              }
              className="w-full rounded-lg border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
              placeholder="Enter phone number"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Seller Bio
            </label>

            <textarea
              rows={5}
              maxLength={1000}
              value={profile.bio || ""}
              onChange={(e) =>
                setProfile({ ...profile, bio: e.target.value })
              }
              className="w-full resize-none rounded-lg border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
              placeholder="Tell buyers about yourself and your products..."
            />

            <p className="mt-1 text-right text-xs text-muted-foreground">
              {(profile.bio || "").length}/1000
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}