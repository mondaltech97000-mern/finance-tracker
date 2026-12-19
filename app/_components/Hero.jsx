"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  MotionConfig,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Check,
  Sparkles,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";

const lines = [
  [{ text: "Manage" }, { text: "Your" }, { text: "Expenses,", accent: true }],
  [
    { text: "Take" },
    { text: "Control" },
    { text: "of" },
    { text: "Your" },
    { text: "Money" },
  ],
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } },
};

const word = {
  hidden: { opacity: 0, y: 28, filter: "blur(12px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

const trust = ["Free to get started", "Secure sign-in", "Budgets, income & expenses in one place"];

function Hero() {
  const previewRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: previewRef,
    offset: ["start end", "center center"],
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [22, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.4], [0.4, 1]);

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden bg-background">
        {/* Grid background */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(100,116,139,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(100,116,139,0.12) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage:
              "radial-gradient(ellipse 70% 60% at 50% 30%, black 30%, transparent 80%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 70% 60% at 50% 30%, black 30%, transparent 80%)",
          }}
        />

        {/* Aurora glows */}
        <motion.div
          animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -top-32 left-1/4 h-[420px] w-[420px] rounded-full bg-brand/25 blur-[110px]"
        />
        <motion.div
          animate={{ x: [0, -50, 0], y: [0, 40, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute right-1/4 top-20 h-[360px] w-[360px] rounded-full bg-teal-400/20 blur-[110px]"
        />
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -30, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] rounded-full bg-sky-400/10 blur-[100px]"
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-20 pt-36 sm:px-6 sm:pt-44 lg:px-8">
          {/* Text content */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="mx-auto max-w-4xl text-center"
          >
            {/* Badge */}
            <motion.div variants={fadeUp} className="mb-7 flex justify-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-4 py-1.5 text-sm font-medium text-brand-dark backdrop-blur dark:text-brand">
                <Sparkles size={15} />
                Smart Expense Management
              </span>
            </motion.div>

            {/* Headline */}
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-navy dark:text-white sm:text-6xl lg:text-7xl">
              {lines.map((line, i) => (
                <span key={i} className="block">
                  {line.map((w, j) => (
                    <motion.span
                      key={j}
                      variants={word}
                      className={`mr-[0.25em] inline-block last:mr-0 ${
                        w.accent
                          ? "bg-linear-to-r from-brand to-teal-500 bg-clip-text text-transparent"
                          : ""
                      }`}
                    >
                      {w.text}
                    </motion.span>
                  ))}
                </span>
              ))}
            </h1>

            {/* Description */}
            <motion.p
              variants={fadeUp}
              className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
            >
              Create your budget, track every expense and save more every
              month. Simple, clean and always in your control.
            </motion.p>

            {/* Buttons */}
            <motion.div
              variants={fadeUp}
              className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
            >
              <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.96 }}>
                <Link
                  href="/sign-in"
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-brand px-8 py-4 text-base font-semibold text-navy shadow-lg shadow-emerald-500/30 transition-all duration-300 hover:bg-brand-dark hover:text-white hover:shadow-xl hover:shadow-emerald-500/40"
                >
                  <span className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                  <span className="relative">Get Started Free</span>
                  <ArrowRight
                    size={18}
                    className="relative transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
              </motion.div>

              <motion.a
                href="#features"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-8 py-4 text-base font-semibold text-foreground backdrop-blur transition-colors duration-300 hover:border-brand hover:text-brand"
              >
                See Features
              </motion.a>
            </motion.div>

            {/* Trust row */}
            <motion.ul
              variants={fadeUp}
              className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground"
            >
              {trust.map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check size={15} className="text-brand" />
                  {item}
                </li>
              ))}
            </motion.ul>
          </motion.div>

          {/* Dashboard preview */}
          <div className="relative mx-auto mt-20 max-w-5xl">
            {/* Glow behind preview */}
            <div className="absolute inset-x-10 -inset-y-6 rounded-[2rem] bg-brand/25 blur-3xl" />

            {/* Floating card: savings */}
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -left-2 top-16 z-20 hidden items-center gap-3 rounded-2xl border border-white/40 bg-white/70 px-4 py-3 shadow-xl shadow-navy/10 backdrop-blur-xl dark:border-white/10 dark:bg-card/70 md:flex lg:-left-10"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/15 text-brand-dark dark:text-brand">
                <TrendingUp size={20} />
              </span>
              <div className="text-left">
                <p className="text-xs text-muted-foreground">Monthly savings</p>
                <p className="text-lg font-bold text-navy dark:text-white">
                  +24%
                </p>
              </div>
            </motion.div>

            {/* Floating card: budget */}
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -right-2 bottom-20 z-20 hidden w-52 rounded-2xl border border-white/40 bg-white/70 px-4 py-3 shadow-xl shadow-navy/10 backdrop-blur-xl dark:border-white/10 dark:bg-card/70 md:block lg:-right-10"
            >
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Budget used</span>
                <span className="font-semibold text-navy dark:text-white">
                  68%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-navy/10 dark:bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: "68%" }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.4, delay: 0.6, ease: "easeOut" }}
                  className="h-full rounded-full bg-linear-to-r from-brand to-teal-400"
                />
              </div>
              <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                <ShieldCheck size={13} className="text-brand" />
                On track this month
              </p>
            </motion.div>

            {/* 3D tilt preview */}
            <div style={{ perspective: 1400 }}>
              <motion.div
                ref={previewRef}
                style={{ rotateX, scale, opacity }}
                className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-navy/20"
              >
                {/* Window bar */}
                <div className="flex items-center gap-2 border-b border-border bg-secondary px-4 py-3">
                  <span className="h-3 w-3 rounded-full bg-red-400" />
                  <span className="h-3 w-3 rounded-full bg-amber-400" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                </div>
                <Image
                  src="/dashboard2.png"
                  alt="dashboard"
                  width={1000}
                  height={700}
                  priority
                  className="h-auto w-full"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default Hero;