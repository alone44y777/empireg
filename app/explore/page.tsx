
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  Search,
  ArrowUpRight,
  Compass,
  ShieldCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ExplorePage() {
  const supabase = await createClient();

  const { data: listings, error } = await supabase
    .from("listings")
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <header className="border-b border-white/10 px-5 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="text-xl font-bold">
            NexGen <span className="text-cyan-400">Community</span>
          </Link>

          <Link
            href="/dashboard"
            className="rounded-xl border border-white/15 px-4 py-2 text-sm hover:bg-white/10"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">
            <Compass size={16} /> Discover Communities
          </div>

          <h1 className="text-4xl font-black md:text-6xl">
            Explore <span className="text-cyan-400">Everything.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-gray-400">
            Discover useful communities, websites, tools and amazing resources.
          </p>
        </div>

        <div className="mx-auto mb-10 flex max-w-2xl items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
          <Search className="text-gray-400" />
          <span className="text-gray-400">
            Explore search will be added in the next step...
          </span>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-400/20 bg-red-400/10 p-6 text-center text-red-300">
            Listings load nahi ho sakin. Database settings check karni hongi.
          </div>
        ) : listings && listings.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:-translate-y-1 hover:border-cyan-400/40"
              >
                {item.thumbnail_url ? (
                  <img
                    src={item.thumbnail_url}
                    alt=""
                    loading="lazy"
                    className="mb-4 h-40 w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="mb-4 flex h-40 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20">
                    <Compass size={38} className="text-cyan-300" />
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold">
                    {item.title || "Untitled Community"}
                  </h2>

                  {item.is_verified === true && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-blue-400/30 bg-blue-400/10 px-2.5 py-1 text-xs font-semibold text-blue-300">
                      <ShieldCheck size={14} />
                      Verified
                    </span>
                  )}
                </div>

                <p className="mt-2 line-clamp-3 text-sm text-gray-400">
                  {item.description || "Discover this community on NexGen."}
                </p>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-bold text-black hover:bg-cyan-300"
                >
                  Visit Link <ArrowUpRight size={16} />
                </a>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center">
            <Compass className="mx-auto mb-4 text-gray-500" size={38} />
            <h2 className="text-xl font-bold">No Communities Yet</h2>
            <p className="mt-2 text-gray-400">
              Approved community links will appear here.
            </p>
            <Link
              href="/register"
              className="mt-5 inline-block rounded-xl bg-cyan-400 px-5 py-3 font-bold text-black"
            >
              Join Community
            </Link>
          </div>
        )}
      </section>

      <footer className="border-t border-white/10 px-5 py-7 text-center text-sm text-gray-500">
        POWERED BY EMPIRE TECH ZONE
      </footer>
    </main>
  );
}
