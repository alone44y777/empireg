
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Explore Categories",
  description:
    "Explore WhatsApp, Telegram, Discord, AI tools, education and other community categories.",
};

function getCategoryIcon(name: string) {
  const value = name.toLowerCase();

  if (value.includes("whatsapp")) return "💬";
  if (value.includes("telegram")) return "✈️";
  if (value.includes("discord")) return "🎮";
  if (value.includes("ai")) return "🤖";
  if (value.includes("developer")) return "💻";
  if (value.includes("education")) return "📚";
  if (value.includes("gaming")) return "🎮";
  if (value.includes("business")) return "💼";
  if (value.includes("technology")) return "⚡";
  if (value.includes("website")) return "🌐";

  return "🌍";
}

export default async function CategoriesPage() {
  const supabase = await createClient();

  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, name")
    .order("name", { ascending: true });

  return (
    <main className="min-h-screen bg-[#080b14] px-4 py-12 text-white sm:px-6">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/"
          className="text-sm text-purple-400 hover:text-purple-300"
        >
          ← Back to Home
        </Link>

        <header className="py-12 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-purple-400">
            Discover More
          </p>

          <h1 className="text-3xl font-black sm:text-5xl">
            Explore Categories
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-400">
            Find communities, tools and resources that match your interests.
          </p>
        </header>

        {error ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-center text-sm text-red-300"
          >
            Categories could not be loaded. Please try again later.
          </div>
        ) : categories && categories.length > 0 ? (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.id}
                href="/explore"
                className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition duration-200 hover:-translate-y-1 hover:border-purple-500/50 hover:bg-purple-500/[0.07]"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-3xl">
                  {getCategoryIcon(category.name)}
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="font-bold text-white group-hover:text-purple-300">
                    {category.name}
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Discover communities
                  </p>
                </div>

                <span className="text-xl text-purple-400">→</span>
              </Link>
            ))}
          </section>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-center">
            <p className="text-gray-400">
              No categories are available yet.
            </p>
          </div>
        )}

        <footer className="mt-16 text-center text-xs tracking-widest text-gray-600">
          POWERED BY EMPIRE TECH ZONE
        </footer>
      </div>
    </main>
  );
}
