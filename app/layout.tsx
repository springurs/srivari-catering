import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { homeTitle, homeDescription, siteName, siteUrl } from "./data/site-seo";
import "./globals.css";
import "./new-year.css";
import "./daily-lunch.css";
import "./thanksgiving-offer.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  title: homeTitle,
  description: homeDescription,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="new-year min-h-full flex flex-col">{children}</body>
    </html>
  );
}
