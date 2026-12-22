"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutGrid,
  PiggyBank,
  ReceiptText,
  Wallet,
  UserRound,
  Settings,
} from "lucide-react";

// Simple demo: the Upgrade link is removed
const menuList = [
  { id: 1, name: "Dashboard", icon: LayoutGrid, path: "/dashboard" },
  { id: 2, name: "Budgets", icon: PiggyBank, path: "/dashboard/budgets" },
  { id: 3, name: "Expenses", icon: ReceiptText, path: "/dashboard/expenses" },
  { id: 4, name: "Income", icon: Wallet, path: "/dashboard/income" },
  { id: 5, name: "Profile", icon: UserRound, path: "/dashboard/profile" },
  { id: 6, name: "Settings", icon: Settings, path: "/dashboard/settings" },
];

function Sidenav() {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-full flex-col border-r border-sidebar-border bg-sidebar px-4 py-6 text-sidebar-foreground">
      {/* Logo */}
      <div className="mb-8 px-1">
        <Link href="/" className="inline-block">
          <Image
            src="/logo.png"
            alt="logo"
            width={140}
            height={90}
            priority
            className="h-auto w-[115px] object-contain"
          />
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Menu
        </p>

        <div className="space-y-1">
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
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-brand/10 text-brand-dark"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{menu.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Sidenav;