"use client";

import React from "react";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import {
  Wallet,
  Receipt,
  TrendingUp,
  PiggyBank,
  Globe,
  Bell,
} from "lucide-react";

const features = [
  {
    icon: Wallet,
    title: "Smart Budgets",
    desc: "Create budgets with your own emoji and see at a glance how much you have spent and what is left.",
    span: "md:col-span-2",
  },
  {
    icon: Receipt,
    title: "Expense Tracking",
    desc: "Log every expense under a budget and review the full history in a clean table.",
  },
  {
    icon: TrendingUp,
    title: "Income Management",
    desc: "Record your income sources so you always know what is coming in.",
  },
  {
    icon: PiggyBank,
    title: "Savings Tracking",
    desc: "Watch your savings grow month by month and stay motivated to save more.",
    span: "md:col-span-2",
  },
  {
    icon: Globe,
    title: "Your Currency",
    desc: "Pick the currency that fits you and see every amount in it.",
  },
  {
    icon: Bell,
    title: "Reminders & Themes",
    desc: "Stay on track with notifications and switch between light and dark mode whenever you like.",
    span: "md:col-span-2",
  },
];

function FeatureCard({ feature, index }) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const Icon = feature.icon;

  function handleMouseMove({ currentTarget, clientX, clientY }) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  const spotlight = useMotionTemplate`radial-gradient(320px circle at ${mouseX}px ${mouseY}px, rgba(16,185,129,0.16), transparent 80%)`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: 0.6,
        delay: (index % 3) * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -6, transition: { duration: 0.25 } }}
      onMouseMove={handleMouseMove}
      className={`group relative overflow-hidden rounded-3xl border border-border bg-card p-7 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-emerald-500/10 ${
        feature.span ?? ""
      }`}
    >
      {/* Mouse spotlight */}
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: spotlight }}
      />

      <div className="relative">
        <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-brand/10 text-brand-dark transition-all duration-300 group-hover:scale-110 group-hover:bg-brand group-hover:text-navy dark:text-brand">
          <Icon size={22} />
        </span>
        <h3 className="text-xl font-bold text-navy dark:text-white">
          {feature.title}
        </h3>
        <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">
          {feature.desc}
        </p>
      </div>
    </motion.div>
  );
}

function Features() {
  return (
    <section
      id="features"
      className="relative scroll-mt-24 bg-background px-4 py-24 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-14 max-w-2xl text-center"
        >
          <span className="text-sm font-semibold uppercase tracking-widest text-brand-dark dark:text-brand">
            Features
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy dark:text-white sm:text-5xl">
            Everything you need to{" "}
            <span className="bg-linear-to-r from-brand to-teal-500 bg-clip-text text-transparent">
              master your money
            </span>
          </h2>
          <p className="mt-4 text-muted-foreground sm:text-lg">
            Simple tools that work together, so managing your finances feels
            effortless.
          </p>
        </motion.div>

        {/* Bento grid */}
        <div className="grid gap-5 md:grid-cols-3">
          {features.map((feature, i) => (
            <FeatureCard key={feature.title} feature={feature} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Features;