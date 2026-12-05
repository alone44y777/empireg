
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, Globe, Users, ShieldCheck, Sparkles,
  Mail, Send, Copy, Check, Compass, Rocket
} from "lucide-react";

export default function AboutPage() {
  const [copied, setCopied] = useState(false);

  async function copyTelegram() {
    try {
      await navigator.clipboard.writeText("@Username_0786");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Please copy @Username_0786 manually.");
    }
  }

  const features = [
    {
      icon: Globe,
      title: "Discover Communities",
      description: "Find WhatsApp, Telegram, Discord communities and useful websites in one place."
    },
    {
      icon: Users,
      title: "Share Your Community",
      description: "Create an account and submit your own groups, channels, servers and websites."
    },
    {
      icon: ShieldCheck,
      title: "Organized Platform",
      description: "Listings go through a review process to help maintain a useful community directory."
    },
    {
      icon: Rocket,
      title: "Manage Your Listings",
      description: "Manage your submitted links and keep your community information updated."
    }
  ];

  return (
    <main className="min-h-screen bg-[#080b14] text-white px-5 py-10">
      <div className="max-w-5xl mx-auto">

        <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-10">
          <ArrowLeft size={18} /> Back to Home
        </Link>

        <section className="relative overflow-hidden rounded-3xl border border-purple-400/20 bg-gradient-to-br from-purple-900/30 via-[#101525] to-[#080b14] p-8 md:p-14">
          <div className="absolute -top-20 -right-20 w-72 h-72 bg-purple-500/20 blur-[100px] rounded-full" />

          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/20 flex items-center justify-center mb-7">
              <Compass size={34} className="text-purple-400" />
            </div>

            <p className="text-purple-400 text-xs font-bold tracking-[4px] mb-4">
              WHO WE ARE
            </p>

            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
              About <span className="text-purple-400">NexGen</span>
              <br /> Community
            </h1>

            <p className="text-gray-300 text-base md:text-lg leading-8 max-w-3xl">
              NexGen Community is a digital platform created to bring
              online communities, useful websites and digital resources
              together in one place. We aim to make discovering and
              sharing online communities simple and accessible for everyone.
            </p>

            <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/10 px-5 py-3 text-purple-300 text-sm">
              <Sparkles size={17} />
              One Platform. Endless Communities.
            </div>
          </div>
        </section>

        <section className="mt-14">
          <p className="text-purple-400 text-xs font-bold tracking-[3px] mb-3">
            OUR PURPOSE
          </p>

          <h2 className="text-3xl font-bold mb-5">
            Why We <span className="text-purple-400">Exist</span>
          </h2>

          <p className="text-gray-400 leading-8 text-base md:text-lg">
            The internet contains millions of communities, but finding
            the right one can be difficult. Our purpose is to organize
            these communities into a single platform where people can
            discover, share and connect with groups that match their
            interests. We want to build a space where knowledge,
            opportunities and useful digital resources are easier to find.
          </p>
        </section>

        <section className="mt-14">
          <p className="text-purple-400 text-xs font-bold tracking-[3px] mb-3">
            WHAT YOU CAN DO
          </p>

          <h2 className="text-3xl font-bold mb-8">
            Explore Our <span className="text-purple-400">Platform</span>
          </h2>

          <div className="grid sm:grid-cols-2 gap-5">
            {features.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 hover:border-purple-400/40 transition">
                  <Icon size={30} className="text-purple-400 mb-5" />
                  <h3 className="text-lg font-bold mb-3">{item.title}</h3>
                  <p className="text-gray-400 text-sm leading-7">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-14 rounded-3xl border border-purple-400/20 bg-purple-500/[0.06] p-8 md:p-10">
          <h2 className="text-3xl font-bold mb-4">
            Our <span className="text-purple-400">Vision</span>
          </h2>
          <p className="text-gray-300 leading-8">
            We envision a connected digital world where everyone can
            easily find valuable communities, share their work and
            discover new opportunities. NexGen Community is built
            around connection, discovery and collaboration.
          </p>

          <Link href="/explore" className="inline-flex items-center gap-2 mt-7 rounded-xl bg-purple-600 hover:bg-purple-500 px-6 py-3 font-semibold transition">
            Explore Communities <Globe size={18} />
          </Link>
        </section>

        <section className="mt-14 rounded-3xl border border-white/10 bg-white/[0.04] p-8">
          <h2 className="text-2xl font-bold mb-7">
            Contact <span className="text-purple-400">Us</span>
          </h2>

          <a href="mailto:darkempire314@gmail.com" className="flex items-center gap-4 p-4 rounded-2xl border border-white/10 mb-4 hover:border-purple-400/40">
            <Mail className="text-purple-400" size={25} />
            <div>
              <p className="text-gray-400 text-xs mb-1">Email Address</p>
              <p className="text-sm break-all">darkempire314@gmail.com</p>
            </div>
          </a>

          <div className="flex items-center gap-3 p-4 rounded-2xl border border-white/10">
            <Send className="text-blue-400 shrink-0" size={25} />
            <div className="flex-1 min-w-0">
              <p className="text-gray-400 text-xs mb-1">Telegram Username</p>
              <p className="text-sm">@Username_0786</p>
            </div>

            <button onClick={copyTelegram} className="flex items-center gap-2 rounded-xl bg-purple-500/20 px-3 py-2 text-purple-300 text-xs">
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </section>

        <footer className="text-center border-t border-white/10 mt-14 pt-8">
          <p className="text-gray-500 text-xs tracking-[3px]">POWERED BY</p>
          <p className="text-purple-400 font-bold tracking-[3px] mt-2">
            EMPIRE TECH ZONE
          </p>
        </footer>

      </div>
    </main>
  );
}
