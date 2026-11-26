
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Save, User, Image as ImageIcon } from "lucide-react";

type ProfileFormProps = {
  userId: string;
  initialName?: string;
  initialAvatar?: string;
  email?: string;
};

export default function ProfileForm({
  userId,
  initialName = "",
  initialAvatar = "",
  email = "",
}: ProfileFormProps) {
  const router = useRouter();

  const [fullName, setFullName] = useState(initialName);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatar);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user || user.id !== userId) {
        throw new Error("Authentication failed. Please log in again.");
      }

      const cleanName = fullName.trim();
      const cleanAvatar = avatarUrl.trim();

      if (!cleanName) {
        throw new Error("Please enter your full name.");
      }

      if (cleanAvatar) {
        try {
          new URL(cleanAvatar);
        } catch {
          throw new Error("Please enter a valid profile image URL.");
        }
      }

      const { error: updateError } = await supabase.auth.updateUser({
        data: {
          full_name: cleanName,
          avatar_url: cleanAvatar || null,
        },
      });

      if (updateError) throw updateError;

      setFullName(cleanName);
      setAvatarUrl(cleanAvatar);
      setMessage("Profile updated successfully.");
      setSuccess(true);

      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <div>
        <label
          htmlFor="profile-full-name"
          className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wide"
        >
          <User size={16} />
          Full Name
        </label>

        <input
          id="profile-full-name"
          type="text"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          placeholder="Enter your full name"
          maxLength={80}
          autoComplete="name"
          required
          className="w-full border border-black bg-white px-4 py-3 text-sm outline-none focus:border-red-600"
        />
      </div>

      <div>
        <label
          htmlFor="profile-avatar-url"
          className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wide"
        >
          <ImageIcon size={16} />
          Profile Image URL
        </label>

        <input
          id="profile-avatar-url"
          type="url"
          value={avatarUrl}
          onChange={(event) => setAvatarUrl(event.target.value)}
          placeholder="https://example.com/image.jpg"
          className="w-full border border-black bg-white px-4 py-3 text-sm outline-none focus:border-red-600"
        />
      </div>

      <div>
        <label
          htmlFor="profile-email"
          className="mb-2 block text-sm font-bold uppercase tracking-wide"
        >
          Email Address
        </label>

        <input
          id="profile-email"
          type="email"
          value={email}
          disabled
          className="w-full border border-gray-300 bg-gray-100 px-4 py-3 text-sm text-gray-500"
        />

        <p className="mt-2 text-xs text-gray-500">
          Email address cannot be changed here.
        </p>
      </div>

      {message && (
        <p
          role="status"
          className={`border p-3 text-sm ${
            success
              ? "border-green-700 bg-green-50 text-green-800"
              : "border-red-300 bg-red-50 text-red-700"
          }`}
        >
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex items-center gap-2 bg-black px-6 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Save size={16} />
        {loading ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}
