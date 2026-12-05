
import type { Metadata, Viewport } from "next";
import "./globals.css";
import AnnouncementBanner from "./announcement-banner";

export const metadata: Metadata = {
  title: {
    default: "NexGen Community",
    template: "%s | NexGen Community",
  },

  description:
    "Discover and share WhatsApp groups, Telegram channels, Discord communities, AI tools, websites and more — all in one platform.",

  applicationName: "NexGen Community",

  keywords: [
    "NexGen Community",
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
  publisher: "NexGen Community",

  openGraph: {
    title: "NexGen Community",
    description:
      "One Platform. Endless Communities. Discover and share communities from around the world.",
    siteName: "NexGen Community",
    images: [
      {
        url: "https://files.catbox.moe/fdkpf4.jpg",
        width: 800,
        height: 800,
        alt: "NexGen Community Logo",
      },
    ],
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "NexGen Community",
    description: "One Platform. Endless Communities.",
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
