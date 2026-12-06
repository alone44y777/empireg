
"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Mail, ArrowLeft } from "lucide-react";

export default function ForgotPasswordPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/reset-password`,
        }
      );

      if (error) throw error;

      setMessage(
        "If your account exists, a password reset email will be sent."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send reset email."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080b14] text-white grid place-items-center p-5">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121827] p-7">
        <div className="text-center mb-7">
          <img
            src="https://files.catbox.moe/fdkpf4.jpg"
            alt="NexGen"
            className="mx-auto mb-4 h-16 w-16 rounded-xl object-cover"
          />
          <h1 className="text-3xl font-black">
            Forgot <span className="text-purple-400">Password?</span>
          </h1>
          <p className="mt-3 text-sm text-gray-400">
            Enter your registered email to receive a password reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="text-sm font-medium">Email Address</label>

          <div className="mt-2 mb-5 flex items-center gap-3 rounded-xl border border-white/15 bg-[#080d19] px-4">
            <Mail size={18} className="text-purple-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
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
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 p-4 font-bold disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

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
      
