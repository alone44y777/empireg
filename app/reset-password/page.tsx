
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LockKeyhole, ArrowLeft } from "lucide-react";

export default function ResetPasswordPage() {
  const supabase = createClient();
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (error || !data.session) {
        setError("Reset link is invalid or expired. Please request a new link.");
      }

      setReady(true);
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === "PASSWORD_RECOVERY" && session) {
        setError("");
        setReady(true);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  async function handleReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        throw new Error("Reset link is invalid or expired. Request a new link.");
      }

      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setMessage("Password updated successfully. Redirecting to dashboard...");

      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 1500);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update password."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080b14] text-white grid place-items-center p-5">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121827] p-7">
        <div className="mb-7 text-center">
          <img
            src="https://files.catbox.moe/fdkpf4.jpg"
            alt="NexGen"
            className="mx-auto mb-4 h-16 w-16 rounded-xl object-cover"
          />
          <h1 className="text-3xl font-black">
            Reset <span className="text-purple-400">Password</span>
          </h1>
          <p className="mt-3 text-sm text-gray-400">
            Create a new password for your account.
          </p>
        </div>

        {!ready ? (
          <p className="text-center text-gray-400">Checking reset link...</p>
        ) : error && !message ? (
          <div>
            <p className="mb-5 text-center text-sm text-red-400">{error}</p>
            <Link
              href="/forgot-password"
              className="block rounded-xl bg-purple-600 p-4 text-center font-bold"
            >
              Request New Reset Link
            </Link>
          </div>
        ) : (
          <form onSubmit={handleReset}>
            <label className="text-sm">New Password</label>
            <div className="mt-2 mb-4 flex items-center gap-3 rounded-xl border border-white/15 bg-[#080d19] px-4">
              <LockKeyhole size={18} className="text-purple-400" />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full bg-transparent py-4 text-white outline-none"
              />
            </div>

            <label className="text-sm">Confirm New Password</label>
            <div className="mt-2 mb-5 flex items-center gap-3 rounded-xl border border-white/15 bg-[#080d19] px-4">
              <LockKeyhole size={18} className="text-purple-400" />
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Enter password again"
                className="w-full bg-transparent py-4 text-white outline-none"
              />
            </div>

            {error && (
              <p className="mb-4 text-sm text-red-400">{error}</p>
            )}

            {message && (
              <p className="mb-4 text-sm text-green-400">{message}</p>
            )}

            <button
              type="submit"
              disabled={loading || !ready}
              className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 p-4 font-bold disabled:opacity-50"
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}

        <Link
          href="/login"
          className="mt-6 flex items-center justify-center gap-2 text-sm text-purple-300"
        >
          <ArrowLeft size={16} /> Back to Login
        </Link>

        <p className="mt-7 text-center text-xs text-gray-500">
          POWERED BY EMPIRE TECH ZONE
        </p>
      </div>
    </main>
  );
    }
            
