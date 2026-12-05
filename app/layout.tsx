
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NexGen Community",
  description: "One Platform. Endless Communities.",
  icons: {
    icon: "https://files.catbox.moe/fdkpf4.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
