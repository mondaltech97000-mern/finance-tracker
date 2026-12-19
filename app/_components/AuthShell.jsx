"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { ArrowLeft, Check, TrendingUp } from "lucide-react";

const points = [
  "Create budgets and track every expense",
  "See income and savings in one place",
  "Your currency, light and dark mode",
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

function AuthShell({ heading, subheading, children }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* LEFT: brand panel */}
        <div className="relative hidden overflow-hidden bg-navy lg:flex lg:flex-col lg:justify-between lg:p-12">
          {/* Grid background */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.08) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
              maskImage:
                "radial-gradient(ellipse 80% 70% at 50% 50%, black 30%, transparent 85%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 80% 70% at 50% 50%, black 30%, transparent 85%)",
            }}
          />

          {/* Animated glows */}
          <motion.div
            animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-brand/30 blur-[110px]"
          />
          <motion.div
            animate={{ x: [0, -40, 0], y: [0, -40, 0] }}
            transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -bottom-24 -right-16 h-96 w-96 rounded-full bg-teal-400/20 blur-[110px]"
          />

          {/* Logo (white pill so it stays visible on navy) */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <Link
              href="/"
              className="inline-block rounded-xl bg-white px-4 py-2 shadow-lg"
            >
              <Image
                src="/logo.png"
                alt="logo"
                width={130}
                height={90}
                priority
                className="h-auto w-[110px]"
              />
            </Link>
          </motion.div>

          {/* Center content */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="relative"
          >
            <motion.h2
              variants={item}
              className="max-w-md text-4xl font-extrabold leading-tight tracking-tight text-white xl:text-5xl"
            >
              {heading}
            </motion.h2>
            <motion.p
              variants={item}
              className="mt-4 max-w-md text-lg leading-relaxed text-slate-300"
            >
              {subheading}
            </motion.p>

            <ul className="mt-8 space-y-4">
              {points.map((text) => (
                <motion.li
                  key={text}
                  variants={item}
                  className="flex items-center gap-3 text-slate-200"
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand/20 text-brand">
                    <Check size={14} strokeWidth={3} />
                  </span>
                  {text}
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Floating glass card */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="w-72 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/20 text-brand">
                  <TrendingUp size={20} />
                </span>
                <div>
                  <p className="text-xs text-slate-400">Budget used</p>
                  <p className="text-lg font-bold text-white">68%</p>
                </div>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "68%" }}
                  transition={{ duration: 1.6, delay: 1.4, ease: "easeOut" }}
                  className="h-full rounded-full bg-linear-to-r from-brand to-teal-400"
                />
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* RIGHT: form */}
        <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
          <div className="pointer-events-none absolute -top-32 right-0 h-80 w-80 rounded-full bg-brand/15 blur-[100px]" />

          {/* Top bar */}
          <div className="relative flex items-center justify-between p-6 sm:p-8">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors duration-300 hover:text-brand"
            >
              <ArrowLeft
                size={16}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />
              Back to home
            </Link>

            {/* Logo on mobile only */}
            <Link href="/" className="lg:hidden">
              <Image
                src="/logo.png"
                alt="logo"
                width={110}
                height={80}
                className="h-auto w-[100px]"
              />
            </Link>
          </div>

          {/* Clerk form */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-1 items-center justify-center px-4 pb-12"
          >
            {children}
          </motion.div>
        </div>
      </div>
    </MotionConfig>
  );
}

export default AuthShell;