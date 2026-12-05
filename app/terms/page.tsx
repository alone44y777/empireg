
import Link from "next/link";
import {
  ArrowLeft, Scale, ShieldCheck, UserCheck,
  Ban, FileText, Link2, AlertTriangle,
  RefreshCw, Mail
} from "lucide-react";

const sections = [
  {
    icon: UserCheck,
    title: "1. Acceptance of Terms",
    points: [
      "By accessing or using NexGen Community, you agree to follow these Terms and Conditions.",
      "If you do not agree with these terms, you should not use the platform.",
      "You must meet the minimum age and legal requirements applicable in your location."
    ]
  },
  {
    icon: Users,
    title: "2. User Accounts",
    points: [
      "You are responsible for providing accurate registration information.",
      "Keep your login credentials confidential.",
      "Do not create accounts to impersonate another person or organization.",
      "You are responsible for activity carried out through your account, subject to applicable law."
    ]
  },
  {
    icon: Link2,
    title: "3. Submitting Listings",
    points: [
      "Users may submit community links, websites, digital tools and other permitted resources.",
      "You must have permission to share the submitted content.",
      "Listings must contain accurate titles, descriptions and working URLs.",
      "Submitting a listing does not guarantee approval or permanent publication.",
      "Administrators may review, reject, edit for moderation purposes, hide or remove listings that violate platform rules."
    ]
  },
  {
    icon: ShieldCheck,
    title: "4. Acceptable Use",
    points: [
      "Do not submit fraudulent, deceptive, malicious or harmful links.",
      "Do not post spam, harassment, threats or abusive material.",
      "Do not violate another person's privacy or intellectual property rights.",
      "Do not attempt unauthorized access, interfere with platform security or misuse its services.",
      "Do not manipulate views, clicks, reviews or platform activity."
    ]
  },
  {
    icon: Ban,
    title: "5. Account Suspension and Termination",
    points: [
      "Accounts may be temporarily suspended or permanently banned for serious or repeated violations.",
      "Examples include fraud, impersonation, spam, malicious links, harassment and security abuse.",
      "Where reasonably possible, users will receive information about the restriction and its general reason.",
      "NexGen Community may take urgent action to protect users, investigate incidents or comply with legal obligations.",
      "Creating another account to evade a ban may result in further restrictions."
    ]
  },
  {
    icon: RefreshCw,
    title: "6. Appeals and Unban Requests",
    points: [
      "Users may request a review of a suspension or ban by emailing darkempire314@gmail.com.",
      "Include your registered email, account details and a clear explanation of your appeal.",
      "The administration will review the available information and may restore access if appropriate.",
      "An appeal does not guarantee an unban.",
      "Repeated abusive appeals or attempts to evade restrictions may lead to additional action."
    ]
  },
  {
    icon: FileText,
    title: "7. Content Ownership",
    points: [
      "Users retain ownership of content they lawfully submit.",
      "By submitting content, you grant NexGen Community permission to display and use it as needed to operate and promote the platform.",
      "You must not upload content that infringes copyright, trademarks or other rights.",
      "You may request removal of your own listing, subject to legitimate operational or legal requirements."
    ]
  },
  {
    icon: AlertTriangle,
    title: "8. Third-Party Links",
    points: [
      "NexGen Community may display links to external websites and services.",
      "We do not own or control every third-party website.",
      "Users should review external services independently before sharing information or using them.",
      "We do not guarantee the availability, accuracy or safety of external websites."
    ]
  },
  {
    icon: Scale,
    title: "9. Limitation of Responsibility",
    points: [
      "The platform is provided on an as-available basis.",
      "We aim to maintain reliable services but do not guarantee uninterrupted or error-free operation.",
      "To the extent permitted by applicable law, NexGen Community is not responsible for losses caused by third-party websites or user-submitted content.",
      "Nothing in these terms excludes rights or responsibilities that cannot legally be excluded."
    ]
  },
  {
    icon: RefreshCw,
    title: "10. Changes to These Terms",
    points: [
      "We may revise these terms when platform features or requirements change.",
      "Updated terms will be published on this page.",
      "Where required, users will be notified of significant changes."
    ]
  }
];

import { Users } from "lucide-react";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#080b14] text-white px-5 py-10">
      <div className="max-w-5xl mx-auto">

        <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-10">
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <header className="rounded-3xl border border-purple-400/20 bg-gradient-to-br from-purple-900/30 via-[#111629] to-[#080b14] p-8 md:p-12 mb-10">
          <div className="w-16 h-16 rounded-2xl bg-purple-500/20 flex items-center justify-center mb-7">
            <Scale size={34} className="text-purple-400" />
          </div>

          <p className="text-purple-400 text-xs font-bold tracking-[4px] mb-4">
            PLATFORM GUIDELINES
          </p>

          <h1 className="text-4xl md:text-6xl font-bold mb-5">
            Terms & <span className="text-purple-400">Conditions</span>
          </h1>

          <p className="text-gray-300 leading-8 max-w-3xl">
            These terms explain the rules, responsibilities and
            conditions for using NexGen Community.
          </p>
        </header>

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
                  {section.points.map((point, index) => (
                    <li key={index} className="flex gap-3 text-gray-400 text-sm leading-7">
                      <span className="text-purple-400">•</span>
                      <span>{point}</span>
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
            <h2 className="text-xl font-bold">Questions or Appeals?</h2>
          </div>

          <p className="text-gray-400 text-sm leading-7 mb-5">
            Contact our administration for questions about these terms,
            account restrictions or appeals.
          </p>

          <a href="mailto:darkempire314@gmail.com" className="inline-flex items-center gap-2 rounded-xl bg-purple-600 hover:bg-purple-500 px-5 py-3 text-sm font-semibold">
            Contact Support <Mail size={17} />
          </a>
        </section>

        <footer className="text-center mt-14 border-t border-white/10 pt-8">
          <p className="text-gray-500 text-xs tracking-[3px]">POWERED BY</p>
          <p className="text-purple-400 font-bold tracking-[3px] mt-2">
            EMPIRE TECH ZONE
          </p>
        </footer>

      </div>
    </main>
  );
}
