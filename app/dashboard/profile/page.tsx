
"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { updateProfile } from "./actions";
import { ArrowLeft, User, Save, LogOut } from "lucide-react";

export default function ProfilePage() {
  const supabase = createClient();
  const router = useRouter();

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.push("/login");
        return;
      }

      const user = data.user;

      setEmail(user.email || "");
      setName(user.user_metadata?.full_name || "");
      setBio(user.user_metadata?.bio || "");
      setAvatar(user.user_metadata?.avatar_url || "");

      setLoading(false);
    }

    loadProfile();
  }, []);

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setMessage("");

    const formData = new FormData();

    formData.set("full_name", name);
    formData.set("bio", bio);
    formData.set("avatar_url", avatar);

    try {
      const result = await updateProfile(formData);

      setMessage(result.message);
    } catch (error) {
      console.error("Profile save failed:", error);
      setMessage("Could not update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080b14] text-cyan-300">
        Loading Profile...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080b14] px-5 py-8 text-white">
      <div className="mx-auto max-w-2xl">

        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-cyan-300"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
            <User size={25} />
          </div>

          <h1 className="text-3xl font-black">
            My <span className="text-cyan-400">Profile</span>
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Manage your NexGen Community account information.
          </p>
        </div>

        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.04] p-6"
        >
          <div className="flex items-center gap-4">
            {avatar ? (
              <img
                src={avatar}
                alt="Profile"
                className="h-16 w-16 rounded-full border border-white/10 object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cyan-400/10 text-cyan-300">
                <User size={30} />
              </div>
            )}

            <div>
              <h2 className="font-bold">{name || "Community Member"}</h2>
              <p className="text-sm text-gray-400">{email}</p>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Full Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              placeholder="Your full name"
              className="w-full rounded-xl border border-white/10 bg-[#101522] px-4 py-3 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Email Address
            </label>
            <input
              value={email}
              disabled
              className="w-full rounded-xl border border-white/10 bg-[#101522] px-4 py-3 text-gray-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Profile Picture URL
            </label>
            <input
              type="url"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="https://example.com/avatar.png"
              className="w-full rounded-xl border border-white/10 bg-[#101522] px-4 py-3 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              About Me / Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={300}
              rows={4}
              placeholder="Write something about yourself..."
              className="w-full resize-none rounded-xl border border-white/10 bg-[#101522] px-4 py-3 outline-none focus:border-cyan-400"
            />
          </div>

          {message && (
            <p className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-cyan-300">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3.5 font-bold text-black hover:bg-cyan-300 disabled:opacity-50"
          >
            <Save size={18} />
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>

        <button
          onClick={handleLogout}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-3 font-semibold text-red-300 hover:bg-red-500/20"
        >
          <LogOut size={18} />
          Logout
        </button>

        <footer className="mt-10 border-t border-white/10 py-6 text-center text-xs text-gray-500">
          POWERED BY EMPIRE TECH ZONE
        </footer>

      </div>
    </main>
  );
}
