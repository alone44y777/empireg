
import Link from "next/link";
import {
  ArrowLeft, ShieldCheck, Lock, UserCheck,
  Ban, RefreshCw, Database, FileText,
  AlertTriangle, Mail, Scale
} from "lucide-react";

const sections = [
  {
    icon: Database,
    title: "1. Information We Collect",
    content: [
      "When you create an account, we may collect your name, email address, profile information and account identifiers.",
      "When you submit a listing, we collect its title, URL, description, category, thumbnail and related information.",
      "We may collect technical information such as login activity, device information and usage data to maintain platform security.",
      "We do not ask users to share their account passwords with administrators."
    ]
  },
  {
    icon: Lock,
    title: "2. How We Use Your Information",
    content: [
      "To create and manage user accounts.",
      "To display approved community listings and public profile information.",
      "To review submitted links, investigate reports and prevent abuse.",
      "To provide notifications and important account-related messages.",
      "To maintain platform functionality, security and performance."
    ]
  },
  {
    icon: ShieldCheck,
    title: "3. Data Protection",
    content: [
      "We use security measures designed to protect account information and platform data.",
      "Access to administrative information should be limited to authorized personnel.",
      "Users should keep their login credentials private and use a strong password.",
      "No online service can guarantee absolute security. We cannot promise that unauthorized access will never occur."
    ]
  },
  {
    icon: UserCheck,
    title: "4. User Responsibilities",
    content: [
      "Provide accurate information when registering.",
      "Do not submit illegal, misleading, harmful or fraudulent links.",
      "Do not impersonate another person, organization or platform administrator.",
      "Do not misuse the platform, spam users, exploit vulnerabilities or interfere with platform operations.",
      "Only submit content that you are authorized to share."
    ]
  },
  {
    icon: Ban,
    title: "5. Account Suspension and Ban Policy",
    content: [
      "NexGen Community may restrict, suspend or permanently ban accounts that violate platform rules.",
      "Possible reasons include spam, fraudulent links, impersonation, harassment, repeated abuse, malicious activity or attempts to bypass platform security.",
      "Temporary suspension may be used while an issue is reviewed or when a temporary restriction is appropriate.",
      "Serious or repeated violations may result in a permanent account ban.",
      "Where reasonably possible, the user will be informed of the restriction and its general reason.",
      "A restriction may also be applied when necessary to protect users, investigate a security incident or comply with applicable law."
    ]
  },
  {
    icon: RefreshCw,
    title: "6. Unban and Appeal Policy",
    content: [
      "A suspended or banned user may request a review by contacting darkempire314@gmail.com.",
      "The appeal should include the registered email address, username if available, and an explanation of why the decision should be reviewed.",
      "The administration may review relevant account activity and the reason for the original restriction.",
      "If the restriction was mistaken or the issue has been resolved, access may be restored.",
      "Submitting an appeal does not guarantee that an account will be unbanned.",
      "Repeated abusive appeals, threats or attempts to evade a ban may lead to further restrictions."
    ]
  },
  {
    icon: FileText,
    title: "7. Listings and User Content",
    content: [
      "Users remain responsible for the links and information they submit.",
      "Submitted listings may be reviewed, approved, rejected, hidden or removed by authorized administrators.",
      "Approval of a listing does not mean NexGen Community owns or guarantees the linked website or service.",
      "We may remove broken, duplicate, misleading, unsafe or rule-breaking listings."
    ]
  },
  {
    icon: Database,
    title: "8. Third-Party Services",
    content: [
      "NexGen Community may use third-party providers such as Supabase for authentication, database storage and file storage.",
      "These providers process information as needed to provide their services.",
      "External websites linked on our platform have their own privacy policies and terms. We are not responsible for their independent data practices."
    ]
  },
  {
    icon: UserCheck,
    title: "9. Your Privacy Rights",
    content: [
      "You may request access to or correction of your account information.",
      "You may request deletion of your account by contacting our support email.",
      "Some information may need to be retained for legitimate security, legal or operational reasons.",
      "Public listings or information already shared outside the platform may not automatically disappear when an account is deleted."
    ]
  },
  {
    icon: AlertTriangle,
    title: "10. Children's Privacy",
    content: [
      "Users should only create accounts if they meet the minimum age requirements applicable in their location and are legally permitted to use the service.",
      "We do not knowingly intend to collect personal information from children who are not permitted to use the platform.",
      "If you believe a child has provided personal information inappropriately, contact us so the matter can be reviewed."
    ]
  },
  {
    icon: Scale,
    title: "11. Changes to This Policy",
    content: [
      "We may update this Privacy Policy when our platform, services or legal requirements change.",
      "Updated versions will be published on this page.",
      "Continued use of the platform after an update means you acknowledge the revised policy, subject to applicable law."
    ]
  }
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#080b14] text-white px-5 py-10">
      <div className="max-w-5xl mx-auto">

        <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition mb-10">
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <header className="relative overflow-hidden rounded-3xl border border-purple-400/20 bg-gradient-to-br from-purple-900/30 via-[#111629] to-[#080b14] p-8 md:p-12 mb-10">
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-purple-500/20 blur-[100px]" />

          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/20 flex items-center justify-center mb-7">
              <ShieldCheck size={34} className="text-purple-400" />
            </div>

            <p className="text-purple-400 text-xs font-bold tracking-[4px] mb-4">
              YOUR PRIVACY MATTERS
            </p>

            <h1 className="text-4xl md:text-6xl font-bold mb-5">
              Privacy <span className="text-purple-400">Policy</span>
            </h1>

            <p className="text-gray-300 leading-8 max-w-3xl">
              This policy explains how NexGen Community collects,
              uses, protects and manages information when you use
              our platform.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <span className="rounded-full border border-purple-400/20 bg-purple-400/10 px-4 py-2 text-purple-300 text-xs">
                Data Protection
              </span>
              <span className="rounded-full border border-purple-400/20 bg-purple-400/10 px-4 py-2 text-purple-300 text-xs">
                Account Security
              </span>
              <span className="rounded-full border border-purple-400/20 bg-purple-400/10 px-4 py-2 text-purple-300 text-xs">
                User Rights
              </span>
            </div>
          </div>
        </header>

        <div className="rounded-2xl border border-blue-400/20 bg-blue-500/[0.06] p-6 mb-8">
          <div className="flex gap-3">
            <ShieldCheck className="text-blue-400 shrink-0" size={23} />
            <div>
              <h2 className="font-bold mb-2">Our Privacy Commitment</h2>
              <p className="text-gray-400 text-sm leading-7">
                We aim to collect only information needed to operate
                the platform, protect accounts and provide its features.
                We do not promise absolute security or sell personal
                information as part of our intended platform practices.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <section key={section.title} className="rounded-2xl border border-white/10 bg-white/[0.035] p-6 md:p-8">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-11 h-11 rounded-xl bg-purple-500/15 flex items-center justify-center">
                    <Icon size={23} className="text-purple-400" />
                  </div>
                  <h2 className="text-lg md:text-xl font-bold">
                    {section.title}
                  </h2>
                </div>

                <ul className="space-y-3">
                  {section.content.map((item, index) => (
                    <li key={index} className="flex gap-3 text-gray-400 text-sm leading-7">
                      <span className="text-purple-400 mt-1">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <section className="mt-8 rounded-2xl border border-purple-400/20 bg-purple-500/[0.06] p-7">
          <div className="flex items-center gap-3 mb-3">
            <Mail className="text-purple-400" size={24} />
            <h2 className="text-xl font-bold">Privacy Questions or Appeals?</h2>
          </div>

          <p className="text-gray-400 text-sm leading-7 mb-5">
            For privacy requests, account suspension reviews,
            unban appeals or other policy questions, contact our team.
          </p>

          <a href="mailto:darkempire314@gmail.com" className="inline-flex items-center gap-2 rounded-xl bg-purple-600 hover:bg-purple-500 px-5 py-3 text-sm font-semibold transition">
            Contact Support
            <Mail size={17} />
          </a>
        </section>

        <footer className="text-center mt-14 border-t border-white/10 pt-8">
          <p className="text-gray-500 text-xs tracking-[3px]">
            POWERED BY
          </p>
          <p className="text-purple-400 font-bold tracking-[3px] mt-2">
            EMPIRE TECH ZONE
          </p>
          <p className="text-gray-600 text-xs mt-4">
            NexGen Community · Privacy Policy
          </p>
        </footer>

      </div>
    </main>
  );
}
