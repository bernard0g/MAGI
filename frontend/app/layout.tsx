import type { Metadata } from "next";
import "./globals.css";
import NavBar from "@/components/layout/NavBar";

export const metadata: Metadata = {
  title: "MAGI System — Multi-Agent AI Intelligence",
  description:
    "A multi-agent AI orchestration platform inspired by Evangelion's MAGI supercomputer. Three specialized agents. One final verdict.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scanlines">
      <body className="min-h-screen bg-magi-bg text-magi-text font-sans antialiased">
        <NavBar />
        <main className="relative">{children}</main>
      </body>
    </html>
  );
}
