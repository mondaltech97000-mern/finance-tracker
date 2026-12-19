"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

function CallToAction() {
  return (
    <section className="bg-background px-4 py-24 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-navy px-6 py-16 text-center shadow-2xl shadow-navy/30 sm:px-16 sm:py-20"
      >
        {/* Glows */}
        <motion.div
          animate={{ x: [0, 40, 0], y: [0, 20, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -left-20 -top-20 h-80 w-80 rounded-full bg-brand/30 blur-[100px]"
        />
        <motion.div
          animate={{ x: [0, -40, 0], y: [0, -20, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-teal-400/20 blur-[100px]"
        />

        <div className="relative">
          <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Ready to take control of your money?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-slate-300 sm:text-lg">
            Start your first budget today and see where every rupee goes.
          </p>

          <motion.div
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.96 }}
            className="mt-9 inline-block"
          >
            <Link
              href="/sign-in"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-brand px-8 py-4 text-base font-semibold text-navy shadow-lg shadow-emerald-500/30 transition-all duration-300 hover:bg-white hover:shadow-xl"
            >
              <span className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <span className="relative">Get Started Free</span>
              <ArrowRight
                size={18}
                className="relative transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

export default CallToAction; 