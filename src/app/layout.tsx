import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "The AI Learning Companion — Binary Search Socratic Tutor",
  description:
    "Teach, Don't Tell: A grounded Socratic AI tutor guiding learners through Binary Search in 3 structured turns.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen bg-[#FDF2EC] text-[#2C1B14] antialiased">
        {children}
      </body>
    </html>
  );
}
