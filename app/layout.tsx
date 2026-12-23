import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MockMate: AI Interview Practice",
  description: "Practise job interviews with AI-generated questions and instant feedback.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}