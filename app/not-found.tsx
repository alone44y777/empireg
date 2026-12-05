import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#080b14] text-white flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-md text-center rounded-3xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl">

        <div className="text-8xl font-black tracking-tighter text-purple-500">
          404
        </div>

        <div className="mx-auto mt-5 mb-6 h-1 w-20 rounded-full bg-purple-500" />

        <h1 className="text-2xl font-bold">
          Page Not Found
        </h1>

        <p className="mt-4 text-sm leading-7 text-gray-400">
          The page you are looking for does not exist,
          may have been moved, or is temporarily unavailable.
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <Link
            href="/"
            className="rounded-xl bg-purple-600 px-5 py-3 font-semibold text-white transition hover:bg-purple-500"
          >
            Back to Home
          </Link>

          <Link
            href="/explore"
            className="rounded-xl border border-white/15 px-5 py-3 font-semibold text-gray-200 transition hover:bg-white/10"
          >
            Explore Communities
          </Link>
        </div>

        <p className="mt-8 text-xs tracking-wider text-gray-600">
          POWERED BY EMPIRE TECH ZONE
        </p>
      </div>
    </main>
  );
}
