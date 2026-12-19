"use client";

import { useId } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

import {
  LayoutGrid,
  PiggyBank,
  ReceiptText,
  ShieldCheck,
  Wallet,
  UserRound,
  Settings,
} from "lucide-react";

const menuList = [
  { id: 1, name: "Dashboard", icon: LayoutGrid, path: "/dashboard" },
  { id: 2, name: "Budgets", icon: PiggyBank, path: "/dashboard/budgets" },
  { id: 3, name: "Expenses", icon: ReceiptText, path: "/dashboard/expenses" },
  { id: 4, name: "Income", icon: Wallet, path: "/dashboard/income" },
  { id: 5, name: "Upgrade", icon: ShieldCheck, path: "/dashboard/upgrade" },
  { id: 6, name: "Profile", icon: UserRound, path: "/dashboard/profile" },
  { id: 7, name: "Settings", icon: Settings, path: "/dashboard/settings" },
];

function Sidenav() {
  const pathname = usePathname();
  // Unique id so desktop and mobile sidebars never share the same animation
  const uid = useId();

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden border-r border-sidebar-border bg-sidebar px-4 py-6 text-sidebar-foreground">
      {/* Background glows */}
      <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-brand/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-20 h-56 w-56 rounded-full bg-teal-400/10 blur-3xl" />

      {/* Logo (white pill keeps it visible on navy) */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative mb-8 px-1"
      >
        <Link
          href="/"
          className="inline-block rounded-xl bg-white px-4 py-2 shadow-lg transition-transform duration-300 hover:scale-[1.03]"
        >
          <Image
            src="/logo.png"
            alt="logo"
            width={140}
            height={90}
            priority
            className="h-auto w-[115px] object-contain"
          />
        </Link>
      </motion.div>

      {/* Navigation */}
      <div className="relative flex-1 overflow-y-auto scrollbar-hide">
        <p className="mb-3 px-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Main Menu
        </p>

        <div className="space-y-1.5">
          {menuList.map((menu, index) => {
            const Icon = menu.icon;

            const isActive =
              menu.path === "/dashboard"
                ? pathname === "/dashboard"
                : pathname === menu.path ||
                  pathname.startsWith(menu.path + "/");

            return (
              <motion.div
                key={menu.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: 0.1 + index * 0.05,
                  duration: 0.45,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Link
                  href={menu.path}
                  className={`group/menu relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-300 ${
                    isActive
                      ? "text-white"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {/* Sliding active background */}
                  {isActive && (
                    <motion.span
                      layoutId={`sidenav-active-${uid}`}
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-xl bg-white/10 ring-1 ring-white/10"
                    >
                      <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-brand" />
                    </motion.span>
                  )}

                  {/* Icon box */}
                  <span
                    className={`relative z-10 grid h-9 w-9 place-items-center rounded-lg transition-all duration-300 ${
                      isActive
                        ? "bg-brand text-navy shadow-lg shadow-emerald-500/30"
                        : "bg-white/5 text-slate-400 group-hover/menu:scale-105 group-hover/menu:bg-white/10 group-hover/menu:text-brand"
                    }`}
                  >
                    <Icon size={19} strokeWidth={1.8} />
                  </span>

                  {/* Name */}
                  <span className="relative z-10 transition-transform duration-300 group-hover/menu:translate-x-0.5">
                    {menu.name}
                  </span>

                  {/* Arrow */}
                  <span
                    className={`relative z-10 ml-auto text-brand transition-all duration-300 ${
                      isActive
                        ? "translate-x-0 opacity-100"
                        : "translate-x-2 opacity-0 group-hover/menu:translate-x-0 group-hover/menu:opacity-100"
                    }`}
                  >
                    →
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Footer tip card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="relative mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur"
      >
        <p className="text-sm font-semibold text-white">
          Save a little every day
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          Set a savings goal on your dashboard and watch it grow.
        </p>
      </motion.div>
    </div>
  );
}

export default Sidenav;