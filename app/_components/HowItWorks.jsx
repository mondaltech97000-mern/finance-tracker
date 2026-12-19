"use client";

import React from "react";
import { motion } from "framer-motion";
import { UserPlus, Target, TrendingUp } from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    title: "Create your account",
    desc: "Sign up in seconds with secure sign-in and get your own private dashboard.",
  },
  {
    icon: Target,
    title: "Set your budgets",
    desc: "Create budgets for the things that matter, like food, travel and bills.",
  },
  {
    icon: TrendingUp,
    title: "Track and save",
    desc: "Add expenses and income, watch your progress and save more every month.",
  },
];

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative scroll-mt-24 overflow-hidden bg-secondary/60 px-4 py-24 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-16 max-w-2xl text-center"
        >
          <span className="text-sm font-semibold uppercase tracking-widest text-brand-dark dark:text-brand">
            How it works
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy dark:text-white sm:text-5xl">
            Get started in 3 simple steps
          </h2>
        </motion.div>

        <div className="relative grid gap-10 md:grid-cols-3 md:gap-8">
          {/* Connecting line (desktop) */}
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, delay: 0.3, ease: "easeInOut" }}
            className="absolute left-[16%] right-[16%] top-8 hidden h-0.5 origin-left bg-linear-to-r from-brand/10 via-brand to-brand/10 md:block"
          />

          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.6,
                  delay: i * 0.15,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative text-center"
              >
                <motion.span
                  whileHover={{ scale: 1.1, rotate: 4 }}
                  className="relative z-10 mx-auto mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-navy text-brand shadow-lg shadow-navy/20 dark:bg-brand dark:text-navy"
                >
                  <Icon size={26} />
                </motion.span>
                <p className="mb-2 text-sm font-bold tracking-widest text-brand-dark dark:text-brand">
                  STEP {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="text-xl font-bold text-navy dark:text-white">
                  {step.title}
                </h3>
                <p className="mx-auto mt-2 max-w-xs leading-relaxed text-muted-foreground">
                  {step.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;