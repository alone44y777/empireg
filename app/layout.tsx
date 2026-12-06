
import type { Metadata, Viewport } from "next";
import "./globals.css";
import AnnouncementBanner from "./announcement-banner";
import { createAdminClient } from "@/lib/supabase/admin";

export async function generateMetadata(): Promise<Metadata> {
  const supabase = createAdminClient();

  const { data } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "general")
    .maybeSingle();

  const settings = data?.value as {
    site_name?: string;
    tagline?: string;
  } | null;

  const siteName =
    typeof settings?.site_name === "string" &&
    settings.site_name.trim().length > 0
      ? settings.site_name.trim()
      : "NexGen Community";

  const tagline =
    typeof settings?.tagline === "string"
      ? settings.tagline
      : "One Platform. Endless Communities.";

  const description =
    "Discover and share WhatsApp groups, Telegram channels, Discord communities, AI tools, websites and more — all in one platform.";

  return {
    title: {
      default: siteName,
      template: `%s | ${siteName}`,
    },

    description,
    applicationName: siteName,

    keywords: [
      siteName,
      "WhatsApp Groups",
      "Telegram Channels",
      "Discord Servers",
      "AI Tools",
      "Online Communities",
      "Developer Tools",
      "Education Communities",
    ],

    authors: [{ name: "Empire Tech Zone" }],
    creator: "Empire Tech Zone",
    publisher: siteName,

    openGraph: {
      title: siteName,
      description: tagline,
      siteName,
      images: [
        {
          url: "https://files.catbox.moe/fdkpf4.jpg",
          width: 800,
          height: 800,
          alt: `${siteName} Logo`,
        },
      ],
      type: "website",
    },

    twitter: {
      card: "summary_large_image",
      title: siteName,
      description: tagline,
      images: ["https://files.catbox.moe/fdkpf4.jpg"],
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
      },
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#080b14",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AnnouncementBanner />
        {children}
      </body>
    </html>
  );
}
