"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const NAV_ITEMS = [
  { label: "HOME", href: "/" },
  { label: "CONSOLE", href: "/console" },
  { label: "ABOUT", href: "/about" },
  { label: "SETTINGS", href: "/settings" },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 border-b border-magi-border bg-magi-bg/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-14">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-7 h-7">
            <div className="absolute inset-0 rounded-sm bg-magi-mel rotate-45 opacity-20 group-hover:opacity-40 transition-opacity" />
            <div className="absolute inset-1 rounded-sm bg-magi-mel rotate-45 opacity-60" />
          </div>
          <span className="font-mono text-sm font-bold tracking-widest text-magi-mel glow-mel uppercase">
            MAGI
          </span>
          <span className="font-mono text-xs text-magi-dim tracking-wider hidden md:block">
            SYSTEM
          </span>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-4 py-1.5 font-mono text-xs tracking-widest transition-colors duration-200 ${
                  active
                    ? "text-magi-mel"
                    : "text-magi-dim hover:text-magi-text"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-indicator"
                    className="absolute inset-0 border-b-2 border-magi-mel bg-magi-mel/5"
                    transition={{ type: "spring", duration: 0.4 }}
                  />
                )}
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* System status pill */}
        <div className="flex items-center gap-2 font-mono text-xs text-magi-dim">
          <span className="w-1.5 h-1.5 rounded-full bg-magi-approve animate-pulse" />
          <span className="hidden md:block">ONLINE</span>
        </div>
      </div>
    </nav>
  );
}
