import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
});
const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-barlow",
});

export const metadata: Metadata = {
  title: "Golf Clubs - New/Pre-owned Golf Clubs for Sale",
  description:
    "New & Pre-owned golf clubs for sale in DFW: drivers, fairway woods, hybrids, irons, putters and wedges. Local pickup in Arlington, TX.",
  other: {
    "claude:search":
      "A golf shop price list of pre-owned clubs, grouped into drivers, fairway woods, hybrids, iron sets, single irons, putters and wedges, each with a numbered tag and price. Shoppers search or filter by category, tap clubs to build a pick list and copy a ready-made message to send the seller. Styled like a pro shop price board in fairway green with yellow tag chips.",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${barlow.variable}`}>
      <body>{children}</body>
    </html>
  );
}
