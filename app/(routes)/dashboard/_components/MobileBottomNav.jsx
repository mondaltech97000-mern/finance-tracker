"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutGrid,
  PiggyBank,
  ReceiptText,
  Wallet,
  Menu,
} from "lucide-react";

const tabs = [
  { name: "Home", icon: LayoutGrid, path: "/dashboard" },
  { name: "Budgets", icon: PiggyBank, path: "/dashboard/budgets" },
  { name: "Expenses", icon: ReceiptText, path: "/dashboard/expenses" },
  { name: "Income", icon: Wallet, path: "/dashboard/income" },
];

// Visible on phones only (hidden from the "md" breakpoint up)
export default function MobileBottomNav({ onMore }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          const isActive =
            tab.path === "/dashboard"
              ? pathname === "/dashboard"
              : pathname === tab.path || pathname.startsWith(tab.path + "/");

          return (
            <Link
              key={tab.path}
              href={tab.path}
              aria-current={isActive ? "page" : undefined}
              className="relative flex h-16 flex-col items-center justify-center gap-1"
            >
              <motion.span
                whileTap={{ scale: 0.85 }}
                className="relative grid h-8 w-14 place-items-center"
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-tab-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-brand/15"
                  />
                )}

                <Icon
                  size={21}
                  strokeWidth={isActive ? 2.4 : 1.9}
                  className={`relative transition-colors duration-200 ${
                    isActive ? "text-brand" : "text-muted-foreground"
                  }`}
                />
              </motion.span>

              <span
                className={`text-[10px] font-semibold transition-colors duration-200 ${
                  isActive ? "text-brand" : "text-muted-foreground"
                }`}
              >
                {tab.name}
              </span>
            </Link>
          );
        })}

        {/* "More" opens the full sidebar (Settings, Profile, etc.) */}
        <button
          type="button"
          onClick={onMore}
          aria-label="Open full menu"
          className="relative flex h-16 flex-col items-center justify-center gap-1"
        >
          <motion.span
            whileTap={{ scale: 0.85 }}
            className="grid h-8 w-14 place-items-center"
          >
            <Menu size={21} strokeWidth={1.9} className="text-muted-foreground" />
          </motion.span>

          <span className="text-[10px] font-semibold text-muted-foreground">
            More
          </span>
        </button>
      </div>
    </nav>
  );
}