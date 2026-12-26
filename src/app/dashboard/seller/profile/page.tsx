"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Camera, Trash2, Upload } from "lucide-react";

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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<SellerProfile>({
    name: "",
    email: "",
    image: "",
    phone: "",
    bio: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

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
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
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
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  async function handleImageUpload(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      event.target.value = "";
      return;
    }

    try {
      setUploading(true);

      const token = await getToken();

      if (!token) {
        toast.error("Please login first");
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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image upload failed");
      }

      const imageUrl =
        data.image || data.user?.image || data.data?.image;

      if (!imageUrl) {
        throw new Error("Uploaded image URL was not returned");
      }

      setProfile((previous) => ({
        ...previous,
        image: imageUrl,
      }));

      window.dispatchEvent(new Event("pixelmart-profile-updated"));
      toast.success("Profile picture uploaded successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image upload failed",
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleRemoveImage() {
    try {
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
        body: JSON.stringify({ image: "" }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to remove image");
      }

      setProfile((previous) => ({
        ...previous,
        image: "",
      }));

      window.dispatchEvent(new Event("pixelmart-profile-updated"));
      toast.success("Profile picture removed");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    }
  }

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

      window.dispatchEvent(new Event("pixelmart-profile-updated"));
      toast.success("Seller profile updated successfully");
      await loadProfile();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Seller Profile</h1>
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
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border bg-muted text-2xl font-bold">
            {profile.image ? (
              <img
                src={profile.image}
                alt="Seller profile"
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
            <p className="text-sm text-muted-foreground">{profile.email}</p>
            <span className="mt-1 inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Seller Account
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
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-60"
              >
                {uploading ? (
                  "Uploading..."
                ) : (
                  <>
                    <Upload size={14} />
                    <Camera size={14} />
                    Upload Photo
                  </>
                )}
              </button>

              {profile.image && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  disabled={uploading}
                  className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold text-red-500"
                >
                  <Trash2 size={14} />
                  Remove Photo
                </button>
              )}
            </div>

            <p className="mt-2 text-xs text-muted-foreground">
              JPG, PNG or WEBP. Maximum size 5MB.
            </p>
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
            disabled={saving || uploading}
            className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}