"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("NexGen Community Error:", error);
  }, [error]);

  return (
    <main className="min-h-screen bg-[#080b14] text-white flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-md text-center rounded-3xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-red-500/20 bg-red-500/10">
          <span className="text-4xl text-red-400">!</span>
        </div>

        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-purple-400">
          NexGen Community
        </p>

        <h1 className="text-2xl font-bold sm:text-3xl">
          Something Went Wrong
        </h1>

        <p className="mt-4 text-sm leading-7 text-gray-400">
          An unexpected error occurred. Please try again. If the problem
          continues, return to the home page.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="flex-1 rounded-xl bg-purple-600 px-5 py-3 font-semibold text-white transition hover:bg-purple-500 active:scale-95"
          >
            Try Again
          </button>

          <a
            href="/"
            className="flex-1 rounded-xl border border-white/15 px-5 py-3 font-semibold text-gray-200 transition hover:bg-white/10"
          >
            Back to Home
          </a>
        </div>

        <p className="mt-8 text-xs tracking-wider text-gray-600">
          POWERED BY EMPIRE TECH ZONE
        </p>
      </div>
    </main>
  );
      }
