"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { UserButton, useUser } from "@clerk/nextjs";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
];

function Header() {
  const { isSignedIn, isLoaded } = useUser();
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 20));

  return (
    <>
      {/* Scroll progress bar */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-linear-to-r from-brand to-teal-400"
      />

      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-4 z-50 flex justify-center px-4"
      >
        <nav
          className={`flex w-full max-w-5xl items-center justify-between rounded-full border px-4 py-2 transition-all duration-500 sm:px-6 ${
            scrolled
              ? "border-border bg-background/80 shadow-lg shadow-navy/5 backdrop-blur-xl"
              : "border-transparent bg-transparent"
          }`}
        >
          {/* Logo */}
          <Link href="/">
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Image
                src="/logo.png"
                alt="logo"
                width={150}
                height={110}
                priority
                className="h-auto w-[110px] sm:w-[140px]"
              />
            </motion.div>
          </Link>

          {/* Center links */}
          <div className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="group relative text-sm font-medium text-muted-foreground transition-colors duration-300 hover:text-foreground"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 h-0.5 w-0 rounded-full bg-brand transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </div>

          {/* Right side */}
          {!isLoaded ? (
            <div className="h-10 w-28" />
          ) : isSignedIn ? (
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="rounded-full border border-border px-5 py-2 text-sm font-semibold transition-colors duration-300 hover:border-brand hover:text-brand"
              >
                Dashboard
              </Link>
              <UserButton />
            </div>
          ) : (
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}>
              <Link
                href="/sign-in"
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:bg-brand hover:text-navy hover:shadow-lg hover:shadow-emerald-500/30 dark:bg-brand dark:text-navy"
              >
                <span className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative">Get Started</span>
                <ArrowRight
                  size={16}
                  className="relative transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </motion.div>
          )}
        </nav>
      </motion.header>
    </>
  );
}

export default Header;