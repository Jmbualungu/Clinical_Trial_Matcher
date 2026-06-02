import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClinicalMatchMate",
  description: "Find clinical trials that match you — plain language eligibility matching powered by AI.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "CMM",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#C15A3C",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
