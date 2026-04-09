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
    <nav className="sticky top-0 z-50 border-b border-magi-border bg-magi-bg/95 backdrop-blur-md">
      <div className="max-w-screen-2xl mx-auto px-8 flex items-center justify-between h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          {/* Three-block MAGI motif */}
          <div className="flex gap-0.5 items-end h-5 flex-shrink-0">
            <div className="w-1.5 h-3 bg-magi-accent rounded-sm opacity-50" />
            <div className="w-1.5 h-4 bg-magi-accent rounded-sm opacity-75" />
            <div className="w-1.5 h-5 bg-magi-accent rounded-sm" />
          </div>
          <span
            style={{ fontFamily: "Oswald, sans-serif", fontWeight: 700, letterSpacing: "0.15em", fontSize: "1.25rem" }}
            className="text-magi-accent uppercase"
          >
            MAGI
          </span>
          <span className="font-mono text-[10px] text-magi-dim/50 tracking-widest hidden md:block pt-0.5">
            SYSTEM
          </span>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-0.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-5 py-2 font-mono text-[11px] tracking-widest transition-colors duration-200 ${
                  active
                    ? "text-magi-accent"
                    : "text-magi-dim/70 hover:text-magi-text"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-indicator"
                    className="absolute inset-0 border-b-2 border-magi-accent bg-magi-accent/5"
                    transition={{ type: "spring", duration: 0.4 }}
                  />
                )}
                <span className="relative">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Status */}
        <div className="flex items-center gap-2 font-mono text-[10px] text-magi-dim/50">
          <span
            className="w-1.5 h-1.5 rounded-full bg-magi-approve flex-shrink-0"
            style={{ boxShadow: "0 0 5px #23863680" }}
          />
          <span className="hidden md:block tracking-widest">ONLINE</span>
        </div>
      </div>
    </nav>
  );
}
