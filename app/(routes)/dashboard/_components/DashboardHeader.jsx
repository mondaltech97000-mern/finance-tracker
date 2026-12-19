"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Moon, Sun } from "lucide-react";

const titles = [
  ["/dashboard/budgets", "Budgets"],
  ["/dashboard/expenses", "Expenses"],
  ["/dashboard/income", "Income"],
  ["/dashboard/upgrade", "Upgrade"],
  ["/dashboard/profile", "Profile"],
  ["/dashboard/settings", "Settings"],
];

function getTitle(pathname) {
  const match = titles.find(
    ([path]) => pathname === path || pathname.startsWith(path + "/")
  );
  return match ? match[1] : "Dashboard";
}

function DashboardHeader({ onMenuClick }) {
  const pathname = usePathname();
  const title = getTitle(pathname);

  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = resolvedTheme === "dark";

  return (
    <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-background/80 px-4 py-3 backdrop-blur-xl sm:px-6">
      {/* Left: hamburger (mobile) + page title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-border text-foreground transition hover:border-brand hover:text-brand md:hidden"
        >
          <Menu size={22} />
        </button>

        <AnimatePresence mode="wait">
          <motion.h1
            key={title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="text-lg font-bold tracking-tight text-foreground sm:text-xl"
          >
            {title}
          </motion.h1>
        </AnimatePresence>
      </div>

      {/* Right: theme toggle + user */}
      <div className="flex items-center gap-3">
        {mounted ? (
          <motion.button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Toggle theme"
            className="grid h-10 w-10 place-items-center rounded-xl border border-border text-muted-foreground transition-colors hover:border-brand hover:text-brand"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isDark ? "moon" : "sun"}
                initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
                transition={{ duration: 0.2 }}
                className="grid place-items-center"
              >
                {isDark ? <Sun size={19} /> : <Moon size={19} />}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        ) : (
          <div className="h-10 w-10" />
        )}

        <UserButton />
      </div>
    </div>
  );
}

export default DashboardHeader;