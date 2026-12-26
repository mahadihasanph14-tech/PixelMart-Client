"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Save, UserCircle, Upload, Trash2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Profile = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  bio?: string;
  role: string;
  status: string;
};

export default function BuyerProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: "",
    image: "",
    phone: "",
    bio: "",
  });

  const getToken = async () => {
    const result = await authClient.token();
    return result.data?.token;
  };

  const loadProfile = useCallback(async () => {
    try {
      const token = await getToken();

      if (!token) {
        toast.error("Please login to view your profile.");
        return;
      }

      const response = await fetch(`${API_URL}/api/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load profile");
      }

      const user: Profile = result.user;
      setProfile(user);
      setForm({
        name: user.name || "",
        image: user.image || "",
        phone: user.phone || "",
        bio: user.bio || "",
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load profile"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, PNG, and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB.");
      event.target.value = "";
      return;
    }

    try {
      setUploading(true);

      const token = await getToken();

      if (!token) {
        toast.error("Please login first.");
        return;
      }

      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(`${API_URL}/api/users/upload-image`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Image upload failed");
      }

      const imageUrl = result.image || result.user?.image || "";

      setForm((previous) => ({ ...previous, image: imageUrl }));

      if (result.user) {
        setProfile(result.user);
      } else {
        setProfile((previous) =>
          previous ? { ...previous, image: imageUrl } : previous
        );
      }

      window.dispatchEvent(new Event("pixelmart-profile-updated"));
      toast.success("Profile photo uploaded successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image upload failed"
      );
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveImage = async () => {
    try {
      setUploading(true);

      const token = await getToken();

      if (!token) {
        toast.error("Please login first.");
        return;
      }

      const response = await fetch(`${API_URL}/api/users/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ image: "" }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not remove photo");
      }

      setForm((previous) => ({ ...previous, image: "" }));
      setProfile(result.user);
      window.dispatchEvent(new Event("pixelmart-profile-updated"));
      toast.success("Profile photo removed.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not remove photo"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.trim()) {
      toast.error("Name is required.");
      return;
    }

    try {
      setSaving(true);

      const token = await getToken();

      if (!token) {
        toast.error("Please login first.");
        return;
      }

      const response = await fetch(`${API_URL}/api/users/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Profile update failed");
      }

      setProfile(result.user);

      setForm({
        name: result.user.name || "",
        image: result.user.image || "",
        phone: result.user.phone || "",
        bio: result.user.bio || "",
      });

      window.dispatchEvent(new Event("pixelmart-profile-updated"));
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Profile update failed"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-center pm-muted">Loading your profile...</div>;
  }

  if (!profile) {
    return (
      <div className="p-6 text-center">
        <p>Unable to load your profile.</p>
        <button
          onClick={loadProfile}
          className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My Profile</h1>
          <p className="mt-1 text-sm pm-muted">
            Manage your personal information and account details.
          </p>
        </div>

        <Link
          href="/dashboard/buyer"
          className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold"
          style={{ borderColor: "var(--border)" }}
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      </div>

      <div className="pm-card rounded-2xl p-6">
        <div className="mb-6 flex flex-wrap items-center gap-4">
          {form.image ? (
            <img
              src={form.image}
              alt={profile.name}
              className="h-20 w-20 rounded-full border object-cover"
            />
          ) : (
            <UserCircle size={76} className="pm-muted" />
          )}

          <div>
            <h2 className="text-xl font-bold">{profile.name}</h2>
            <p className="text-sm pm-muted">{profile.email}</p>
            <span className="mt-2 inline-block rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-500">
              {profile.role}
            </span>

            <div className="mt-3 flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <Upload size={15} />
                {uploading ? "Uploading..." : "Upload Photo"}
              </button>

              {form.image && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  disabled={uploading}
                  className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold text-red-500 disabled:opacity-60"
                  style={{ borderColor: "var(--border)" }}
                >
                  <Trash2 size={15} />
                  Remove Photo
                </button>
              )}
            </div>

            <p className="mt-2 text-xs pm-muted">
              JPG, PNG or WEBP. Maximum file size: 5MB.
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Full Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border bg-transparent px-4 py-3 outline-none focus:border-blue-500"
                style={{ borderColor: "var(--border)" }}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Email Address
              </label>
              <input
                type="email"
                value={profile.email}
                readOnly
                className="w-full cursor-not-allowed rounded-lg border bg-gray-500/10 px-4 py-3 opacity-70"
                style={{ borderColor: "var(--border)" }}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Phone Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Enter your phone number"
                className="w-full rounded-lg border bg-transparent px-4 py-3 outline-none focus:border-blue-500"
                style={{ borderColor: "var(--border)" }}
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">Bio</label>
            <textarea
              rows={4}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tell us something about yourself..."
              className="w-full resize-none rounded-lg border bg-transparent px-4 py-3 outline-none focus:border-blue-500"
              style={{ borderColor: "var(--border)" }}
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Account Role
              </label>
              <input
                value={profile.role}
                readOnly
                className="w-full cursor-not-allowed rounded-lg border bg-gray-500/10 px-4 py-3 opacity-70"
                style={{ borderColor: "var(--border)" }}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Account Status
              </label>
              <input
                value={profile.status}
                readOnly
                className="w-full cursor-not-allowed rounded-lg border bg-gray-500/10 px-4 py-3 opacity-70"
                style={{ borderColor: "var(--border)" }}
              />
            </div>
          </div>

          <div
            className="flex justify-end border-t pt-5"
            style={{ borderColor: "var(--border)" }}
          >
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}