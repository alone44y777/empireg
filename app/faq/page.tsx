
import Link from "next/link";

const faqs = [
  {
    question: "What is NexGen Community?",
    answer:
      "NexGen Community is a platform where people can discover and share WhatsApp groups, Telegram channels, Discord servers, websites, AI tools and other online communities.",
  },
  {
    question: "Do I need an account to explore communities?",
    answer:
      "No. Anyone can browse approved public listings. You need an account to submit and manage your own listings.",
  },
  {
    question: "How can I submit my community?",
    answer:
      "Create an account, open your dashboard and select Add New Listing. Enter the required details and submit your listing for review.",
  },
  {
    question: "Why is my listing pending?",
    answer:
      "New submissions may require administrator review. Your listing will remain pending until an administrator approves or rejects it.",
  },
  {
    question: "Can I edit or delete my submitted listings?",
    answer:
      "You can manage your own listings from the My Listings section of your dashboard, subject to platform rules.",
  },
  {
    question: "What happens if my listing is rejected?",
    answer:
      "You may review the rejection reason shown in your dashboard and make the necessary corrections before submitting again, where permitted.",
  },
  {
    question: "Can my account be suspended?",
    answer:
      "Accounts may be suspended for serious or repeated violations of platform rules. You can contact the support email listed on our About page to request a review.",
  },
  {
    question: "Can I request an account review or unban?",
    answer:
      "Yes. Contact darkempire314@gmail.com with your account details and explain your situation. Each request is reviewed, but restoration is not guaranteed.",
  },
  {
    question: "Is every submitted link automatically approved?",
    answer:
      "No. Submissions are subject to review. Harmful, misleading, duplicate or rule-breaking content may be rejected or removed.",
  },
  {
    question: "How can I contact the team?",
    answer:
      "Visit our About page for the official email and Telegram contact information.",
  },
];

export const metadata = {
  title: "Frequently Asked Questions",
  description:
    "Find answers about NexGen Community accounts, listings, approvals, and platform policies.",
};

export default function FAQPage() {
  return (
    <main className="min-h-screen bg-[#080b14] px-4 py-12 text-white sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300"
        >
          ← Back to Home
        </Link>

        <header className="py-12 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-purple-400">
            Help Center
          </p>

          <h1 className="text-3xl font-black sm:text-5xl">
            Frequently Asked Questions
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-gray-400 sm:text-base">
            Everything you need to know about using NexGen Community.
          </p>
        </header>

        <section className="space-y-4">
          {faqs.map((faq, index) => (
            <details
              key={index}
              className="group rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-purple-500/40"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                <span>{faq.question}</span>
                <span className="text-xl text-purple-400 transition group-open:rotate-45">
                  +
                </span>
              </summary>

              <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-7 text-gray-400">
                {faq.answer}
              </p>
            </details>
          ))}
        </section>

        <div className="mt-12 rounded-2xl border border-purple-500/20 bg-purple-500/[0.07] p-6 text-center">
          <h2 className="text-xl font-bold">Still need help?</h2>
          <p className="mt-2 text-sm text-gray-400">
            Visit our About page to find our contact details.
          </p>
          <Link
            href="/about"
            className="mt-5 inline-block rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold hover:bg-purple-500"
          >
            Contact Information
          </Link>
        </div>

        <footer className="mt-12 text-center text-xs tracking-widest text-gray-600">
          POWERED BY EMPIRE TECH ZONE
        </footer>
      </div>
    </main>
  );
    }
