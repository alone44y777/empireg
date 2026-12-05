
import Link from "next/link";
import {
  Globe,
  Users,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  Compass,
  Rocket,
} from "lucide-react";

const features = [
  {
    icon: Globe,
    title: "Discover Communities",
    description:
      "Explore WhatsApp, Telegram, Discord communities and useful websites in one place.",
  },
  {
    icon: Users,
    title: "Build Connections",
    description:
      "Find people, communities and resources that match your interests.",
  },
  {
    icon: ShieldCheck,
    title: "Reviewed Listings",
    description:
      "Listings are submitted for review before appearing publicly.",
  },
  {
    icon: Sparkles,
    title: "Useful Resources",
    description:
      "Discover AI tools, developer resources, education and technology platforms.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <header className="border-b border-white/10 px-5 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="text-xl font-black">
            NexGen <span className="text-cyan-400">Community</span>
          </Link>

          <Link
            href="/explore"
            className="rounded-xl border border-white/10 px-4 py-2 text-sm hover:border-cyan-400"
          >
            Explore
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-20 text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">
          <Sparkles size={16} />
          About Our Platform
        </div>

        <h1 className="text-4xl font-black leading-tight md:text-6xl">
          One Platform.
          <br />
          <span className="text-cyan-400">
            Endless Communities.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-400">
          NexGen Community is a discovery platform designed to bring
          communities, websites, technology tools and useful resources
          together in one place.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 font-bold text-black hover:bg-cyan-300"
          >
            <Compass size={18} />
            Explore Communities
          </Link>

          <Link
            href="/register"
            className="rounded-xl border border-white/15 px-6 py-3 font-semibold hover:border-cyan-400"
          >
            Join NexGen
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-black">
            What Makes Us <span className="text-cyan-400">Different?</span>
          </h2>
          <p className="mt-3 text-gray-400">
            Everything you need to discover and share useful resources.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-7 transition hover:-translate-y-1 hover:border-cyan-400/40"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
                  <Icon size={25} />
                </div>

                <h3 className="text-xl font-bold">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-7 text-gray-400">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mx-5 mb-16 rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 px-6 py-12 text-center md:mx-auto md:max-w-6xl">
        <Rocket className="mx-auto mb-5 text-cyan-300" size={38} />

        <h2 className="text-3xl font-black">
          Be Part of the <span className="text-cyan-400">Next Generation</span>
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-gray-400">
          Share your community, discover new opportunities and grow
          with the NexGen Community platform.
        </p>

        <Link
          href="/register"
          className="mt-7 inline-block rounded-xl bg-cyan-400 px-6 py-3 font-bold text-black hover:bg-cyan-300"
        >
          Get Started
        </Link>
      </section>

      <footer className="border-t border-white/10 px-5 py-7 text-center">
        <Link
          href="/"
          className="mb-3 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-cyan-300"
        >
          <ArrowLeft size={15} />
          Back to Home
        </Link>

        <p className="mt-3 text-xs tracking-widest text-gray-500">
          POWERED BY EMPIRE TECH ZONE
        </p>
      </footer>
    </main>
  );
}
