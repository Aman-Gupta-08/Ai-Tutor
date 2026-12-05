import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { PocketTutorWidget } from "@/components/PocketTutorWidget";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Brainy Tutor · Tinycrew Socratic & AlgoVision Study Platform",
  description:
    "Teach, Don't Tell: Guided 3-turn Socratic AI tutoring paired with AlgoVision visual step playback across STEM, Humanities, and Custom Notes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={plusJakartaSans.variable}
    >
      <body className="min-h-screen bg-[#F8F9FB] text-[#111827] antialiased">
        {children}
        <PocketTutorWidget />
      </body>
    </html>
  );
}
