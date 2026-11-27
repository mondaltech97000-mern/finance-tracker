
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutGrid,
  PiggyBank,
  ReceiptText,
  ShieldCheck,
  Wallet,
  UserRound,
  Settings,
} from "lucide-react";

function Sidenav() {
  const pathname = usePathname();

  const menuList = [
    {
      id: 1,
      name: "Dashboard",
      icon: LayoutGrid,
      path: "/dashboard",
    },
    {
      id: 2,
      name: "Budgets",
      icon: PiggyBank,
      path: "/dashboard/budgets",
    },
    {
      id: 3,
      name: "Expenses",
      icon: ReceiptText,
      path: "/dashboard/expenses",
    },
    {
      id: 4,
      name: "Income",
      icon: Wallet,
      path: "/dashboard/income",
    },
    {
      id: 5,
      name: "Upgrade",
      icon: ShieldCheck,
      path: "/dashboard/upgrade",
    },
    {
      id: 6,
      name: "Profile",
      icon: UserRound,
      path: "/dashboard/profile",
    },
    {
      id: 7,
      name: "Settings",
      icon: Settings,
      path: "/dashboard/settings",
    },
  ];

  return (
    <div
      className="
        group relative flex h-screen w-[256px] flex-col
        overflow-hidden border-r border-gray-200/70
        bg-white px-4 py-6
        shadow-[4px_0_24px_rgba(0,0,0,0.04)]
        transition-colors duration-300

        dark:border-gray-800
        dark:bg-gray-950
        dark:shadow-[4px_0_24px_rgba(0,0,0,0.2)]
      "
    >
      {/* Background Glow */}
      <div
        className="
          pointer-events-none absolute -left-20 -top-20
          h-48 w-48 rounded-full
          bg-blue-100/40 blur-3xl
          dark:bg-blue-900/20
        "
      />

      <div
        className="
          pointer-events-none absolute -bottom-20 -right-20
          h-48 w-48 rounded-full
          bg-purple-100/30 blur-3xl
          dark:bg-purple-900/20
        "
      />

      {/* Logo */}
      <div className="relative mb-8 flex items-center px-3">
        <Image
          src="/logo.png"
          alt="logo"
          width={140}
          height={90}
          priority
          className="
            h-auto w-[145px] object-contain
            transition duration-300 ease-out
            hover:scale-[1.03]
          "
        />
      </div>

      {/* Navigation */}
      <div className="relative flex-1 overflow-y-auto scrollbar-hide">
        <p
          className="
            mb-3 px-4 text-[11px] font-semibold
            uppercase tracking-[0.18em]
            text-gray-600
            dark:text-gray-400
          "
        >
          Main Menu
        </p>

        <div className="space-y-2">
          {menuList.map((menu) => {
            const Icon = menu.icon;

            const isActive =
              menu.path === "/dashboard"
                ? pathname === "/dashboard"
                : pathname === menu.path ||
                  pathname.startsWith(menu.path + "/");

            return (
              <Link
                key={menu.id}
                href={menu.path}
                className={`
                  group/menu relative flex cursor-pointer
                  items-center gap-3 overflow-hidden
                  rounded-xl px-4 py-3.5 text-sm font-medium
                  transition-all duration-300 ease-out

                  ${
                    isActive
                      ? `
                        bg-blue-100 text-blue-700 shadow-sm
                        dark:bg-blue-500/15 dark:text-blue-400
                      `
                      : `
                        text-gray-700
                        dark:text-gray-300
                      `
                  }

                  hover:translate-x-1
                  hover:bg-gradient-to-r
                  hover:from-blue-100
                  hover:to-indigo-100
                  hover:text-blue-700
                  hover:shadow-sm

                  dark:hover:from-blue-500/15
                  dark:hover:to-indigo-500/15
                  dark:hover:text-blue-400
                `}
              >
                {/* Active Indicator */}
                <span
                  className={`
                    absolute left-0 top-1/2 w-[3px]
                    -translate-y-1/2 rounded-r-full
                    bg-blue-700
                    transition-all duration-300
                    dark:bg-blue-400

                    ${isActive ? "h-7" : "h-0 group-hover/menu:h-7"}
                  `}
                />

                {/* Icon Box */}
                <span
                  className={`
                    flex h-9 w-9 items-center justify-center
                    rounded-lg transition-all duration-300

                    ${
                      isActive
                        ? `
                          bg-white text-blue-600 shadow-sm
                          dark:bg-blue-400/15 dark:text-blue-400
                        `
                        : `
                          bg-gray-50 text-gray-500
                          dark:bg-gray-800 dark:text-gray-400
                        `
                    }

                    group-hover/menu:bg-white
                    group-hover/menu:text-blue-600
                    group-hover/menu:shadow-sm
                    group-hover/menu:scale-105

                    dark:group-hover/menu:bg-gray-800
                    dark:group-hover/menu:text-blue-400
                  `}
                >
                  <Icon
                    size={19}
                    strokeWidth={1.8}
                    className="
                      transition-transform duration-300
                      group-hover/menu:scale-110
                    "
                  />
                </span>

                {/* Menu Name */}
                <span
                  className="
                    transition-all duration-300
                    group-hover/menu:translate-x-0.5
                  "
                >
                  {menu.name}
                </span>

                {/* Right Arrow */}
                <span
                  className={`
                    ml-auto text-blue-500
                    dark:text-blue-400
                    transition-all duration-300

                    ${
                      isActive
                        ? "translate-x-0 opacity-100"
                        : `
                          translate-x-2 opacity-0
                          group-hover/menu:translate-x-0
                          group-hover/menu:opacity-100
                        `
                    }
                  `}
                >
                  →
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Sidenav;
