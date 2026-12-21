"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

import Sidenav from "./_components/Sidenav";
import DashboardHeader from "./_components/DashboardHeader";
import QuickActions from "./_components/QuickActions";
import MobileBottomNav from "./_components/MobileBottomNav";

function DashboardLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Close mobile menu when navigating to another page
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close mobile menu with the Escape key
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    // "tabular-nums" makes every digit the same width, so money columns line up
    <div className="min-h-screen bg-background tabular-nums">
      {/* Desktop Sidebar */}
      <div className="fixed left-0 top-0 z-40 hidden h-screen w-64 md:block">
        <Sidenav />
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.button
            key="overlay"
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar */}
      <div
        className={`fixed left-0 top-0 z-50 h-screen w-64 max-w-[85vw] shadow-2xl transition-transform duration-300 ease-out md:hidden ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidenav />
      </div>

      {/* Main Dashboard Content */}
      <div className="min-h-screen min-w-0 md:ml-64">
        <DashboardHeader
          onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        />

        {/* Page Content (fades in on every page change).
            "pb-24" leaves room for the bottom bar on phones only. */}
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="min-w-0 pb-24 md:pb-0"
        >
          {children}
        </motion.main>
      </div>

      {/* Phone-only bottom navigation */}
      <MobileBottomNav onMore={() => setMobileMenuOpen(true)} />

      {/* Floating quick-add button + Ctrl+K search */}
      <QuickActions />
    </div>
  );
}

export default DashboardLayout;