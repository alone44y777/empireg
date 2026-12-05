
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, Heart, ExternalLink, Compass } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const supabase = await createClient();

  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    redirect("/login");
  }

  const { data: favorites, error } = await supabase
    .from("favorites")
    .select(`
      id,
      listing_id,
      listings (
        id,
        title,
        url,
        description,
        thumbnail_url,
        status
      )
    `)
    .eq("user_id", authData.user.id)
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-[#080b14] px-5 py-8 text-white">
      <div className="mx-auto max-w-5xl">

        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-cyan-300"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-pink-500/10 text-pink-400">
            <Heart size={25} />
          </div>

          <h1 className="text-3xl font-black">
            My <span className="text-pink-400">Favorites</span>
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Your saved communities and favorite resources.
          </p>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-red-300">
            Could not load favorites. Please check database settings.
          </div>
        ) : !favorites || favorites.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center">
            <Heart className="mx-auto mb-4 text-gray-500" size={42} />

            <h2 className="text-xl font-bold">
              No Favorites Yet
            </h2>

            <p className="mt-2 text-gray-400">
              Explore communities and save your favorites here.
            </p>

            <Link
              href="/explore"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 font-bold text-black"
            >
              <Compass size={18} />
              Explore Communities
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {favorites.map((favorite: any) => {
              const item = Array.isArray(favorite.listings)
                ? favorite.listings[0]
                : favorite.listings;

              if (!item || item.status !== "approved") {
                return null;
              }

              return (
                <article
                  key={favorite.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-pink-400/40"
                >
                  {item.thumbnail_url ? (
                    <img
                      src={item.thumbnail_url}
                      alt=""
                      className="mb-4 h-40 w-full rounded-xl object-cover"
                    />
                  ) : (
                    <div className="mb-4 flex h-40 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500/20 to-purple-500/20">
                      <Heart size={38} className="text-pink-300" />
                    </div>
                  )}

                  <h2 className="text-lg font-bold">
                    {item.title}
                  </h2>

                  <p className="mt-2 line-clamp-3 text-sm text-gray-400">
                    {item.description || "Saved community"}
                  </p>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-bold text-black"
                  >
                    Visit Link
                    <ExternalLink size={15} />
                  </a>
                </article>
              );
            })}
          </div>
        )}

        <footer className="mt-12 border-t border-white/10 py-6 text-center text-xs text-gray-500">
          POWERED BY EMPIRE TECH ZONE
        </footer>

      </div>
    </main>
  );
}
