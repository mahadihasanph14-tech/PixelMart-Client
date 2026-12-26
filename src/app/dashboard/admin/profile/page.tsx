"use client";

import { useEffect, useState, ChangeEvent } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Camera, Trash2, Save, User } from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Profile = {
  name: string;
  email: string;
  image?: string;
  phone?: string;
  bio?: string;
  role?: string;
  status?: string;
};

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<Profile>({
    name: "",
    email: "",
    image: "",
    phone: "",
    bio: "",
    role: "Admin",
    status: "",
  });

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function getToken() {
    const result = await authClient.token();
    return (result as { data?: { token?: string } })?.data?.token;
  }

  async function loadProfile() {
    try {
      const token = await getToken();

      if (!token) throw new Error("Please sign in again.");

      const response = await fetch(`${API_URL}/api/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load profile.");
      }

      setProfile({
        name: result.user.name || "",
        email: result.user.email || "",
        image: result.user.image || "",
        phone: result.user.phone || "",
        bio: result.user.bio || "",
        role: result.user.role || "Admin",
        status: result.user.status || "",
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load profile."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be under 5MB.");
      return;
    }

    try {
      setUploading(true);

      const token = await getToken();
      if (!token) throw new Error("Please sign in again.");

      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(`${API_URL}/api/users/upload-image`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Image upload failed.");
      }

      const image = result.image || result.user?.image;

      if (!image) throw new Error("Uploaded image URL was not returned.");

      setProfile((previous) => ({ ...previous, image }));

      window.dispatchEvent(new Event("pixelmart-profile-updated"));
      toast.success("Profile picture uploaded successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  async function removeImage() {
    setProfile((previous) => ({ ...previous, image: "" }));
    toast.success("Picture will be removed when you save your profile.");
  }

  async function saveProfile() {
    try {
      setSaving(true);

      const token = await getToken();
      if (!token) throw new Error("Please sign in again.");

      const response = await fetch(`${API_URL}/api/users/me`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: profile.name,
          image: profile.image || "",
          phone: profile.phone,
          bio: profile.bio,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Profile update failed.");
      }

      window.dispatchEvent(new Event("pixelmart-profile-updated"));
      toast.success("Admin profile updated successfully.");
      await loadProfile();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Profile update failed."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6 text-[var(--muted)]">Loading admin profile...</div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--foreground)]">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Manage your administrator account information.
        </p>
      </div>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border border-[var(--border)] bg-[var(--background)]">
            {profile.image ? (
              <img
                src={profile.image}
                alt="Admin profile"
                className="h-full w-full object-cover"
              />
            ) : (
              <User size={42} className="text-[var(--muted)]" />
            )}
          </div>

          <div>
            <h2 className="font-semibold text-[var(--foreground)]">
              Profile Picture
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              JPG, PNG or WEBP. Maximum 5MB.
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">
                <Camera size={16} />
                {uploading ? "Uploading..." : "Upload Photo"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>

              {profile.image && (
                <button
                  type="button"
                  onClick={removeImage}
                  className="flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2 text-sm text-red-500"
                >
                  <Trash2 size={16} />
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <div>
          <label className="mb-2 block text-sm text-[var(--muted)]">
            Full Name
          </label>
          <input
            value={profile.name}
            onChange={(event) =>
              setProfile({ ...profile, name: event.target.value })
            }
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-[var(--foreground)] outline-none"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-[var(--muted)]">
            Email Address
          </label>
          <input
            value={profile.email}
            disabled
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-[var(--muted)]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-[var(--muted)]">
            Phone Number
          </label>
          <input
            value={profile.phone || ""}
            onChange={(event) =>
              setProfile({ ...profile, phone: event.target.value })
            }
            placeholder="Enter phone number"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-[var(--foreground)] outline-none"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-[var(--muted)]">
            Bio
          </label>
          <textarea
            value={profile.bio || ""}
            onChange={(event) =>
              setProfile({ ...profile, bio: event.target.value })
            }
            rows={4}
            placeholder="Write something about yourself..."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-[var(--foreground)] outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-[var(--muted)]">
              Role
            </label>
            <input
              value={profile.role || "Admin"}
              disabled
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-[var(--muted)]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[var(--muted)]">
              Account Status
            </label>
            <input
              value={profile.status || "Active"}
              disabled
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-[var(--muted)]"
            />
          </div>
        </div>

        <button
          onClick={saveProfile}
          disabled={saving || uploading}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <Save size={17} />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </section>
    </div>
  );
}