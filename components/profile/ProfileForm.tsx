
"use client";

import { useState } from "react";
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
  const supabase = createClient();

  const [fullName, setFullName] = useState(initialName);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatar);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user || user.id !== userId) {
        throw new Error("Authentication failed. Please log in again.");
      }

      const { error } = await supabase.from("profiles").upsert(
        {
          id: userId,
          full_name: fullName.trim(),
          avatar_url: avatarUrl.trim() || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

      if (error) throw error;

      setMessage("Profile updated successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <div>
        <label className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
          <User size={16} />
          Full Name
        </label>

        <input
          type="text"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          placeholder="Enter your full name"
          maxLength={80}
          className="w-full border border-black bg-white px-4 py-3 text-sm outline-none focus:border-red-600"
        />
      </div>

      <div>
        <label className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
          <ImageIcon size={16} />
          Profile Image URL
        </label>

        <input
          type="url"
          value={avatarUrl}
          onChange={(event) => setAvatarUrl(event.target.value)}
          placeholder="https://example.com/image.jpg"
          className="w-full border border-black bg-white px-4 py-3 text-sm outline-none focus:border-red-600"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-bold uppercase tracking-wide">
          Email Address
        </label>

        <input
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
        <p role="status" className="border border-gray-300 p-3 text-sm">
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
