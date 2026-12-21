"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutGrid,
  PiggyBank,
  ReceiptText,
  Wallet,
  UserRound,
  Settings,
  Plus,
  Search,
  Sun,
  Moon,
  CornerDownLeft,
} from "lucide-react";

export default function QuickActions() {
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  // Everything the palette can do
  const items = useMemo(
    () => [
      {
        id: "add-income",
        group: "Quick actions",
        label: "Add income",
        hint: "Opens the income page",
        icon: Wallet,
        href: "/dashboard/income",
      },
      {
        id: "add-expense",
        group: "Quick actions",
        label: "Add an expense",
        hint: "Choose a budget first",
        icon: ReceiptText,
        href: "/dashboard/budgets",
      },
      {
        id: "new-budget",
        group: "Quick actions",
        label: "Create a budget",
        hint: "Opens the budgets page",
        icon: PiggyBank,
        href: "/dashboard/budgets",
      },
      {
        id: "dashboard",
        group: "Go to",
        label: "Dashboard",
        icon: LayoutGrid,
        href: "/dashboard",
      },
      {
        id: "budgets",
        group: "Go to",
        label: "Budgets",
        icon: PiggyBank,
        href: "/dashboard/budgets",
      },
      {
        id: "expenses",
        group: "Go to",
        label: "Expenses",
        icon: ReceiptText,
        href: "/dashboard/expenses",
      },
      {
        id: "income",
        group: "Go to",
        label: "Income",
        icon: Wallet,
        href: "/dashboard/income",
      },
      {
        id: "settings",
        group: "Go to",
        label: "Settings",
        icon: Settings,
        href: "/dashboard/settings",
      },
      {
        id: "profile",
        group: "Go to",
        label: "Profile",
        icon: UserRound,
        href: "/dashboard/profile",
      },
      {
        id: "theme",
        group: "Preferences",
        label: isDark ? "Switch to light mode" : "Switch to dark mode",
        icon: isDark ? Sun : Moon,
        run: () => setTheme(isDark ? "light" : "dark"),
      },
    ],
    [isDark, setTheme]
  );

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();

    return search
      ? items.filter((item) => item.label.toLowerCase().includes(search))
      : items;
  }, [items, query]);

  const openPalette = useCallback(() => {
    setQuery("");
    setActiveIndex(0);
    setMenuOpen(false);
    setPaletteOpen(true);
  }, []);

  const run = (item) => {
    if (!item) return;

    setPaletteOpen(false);
    setMenuOpen(false);

    if (item.href) {
      router.push(item.href);
    } else if (item.run) {
      item.run();
    }
  };

  // Ctrl/Cmd + K opens the palette, Escape closes everything
  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();

        if (paletteOpen) {
          setPaletteOpen(false);
        } else {
          openPalette();
        }
      }

      if (event.key === "Escape") {
        setPaletteOpen(false);
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [paletteOpen, openPalette]);

  // Close everything when the page changes
  useEffect(() => {
    setPaletteOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  // Reset the highlighted row when the search changes
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Keep the highlighted row visible
  useEffect(() => {
    if (!paletteOpen) return;

    document
      .getElementById(`quick-item-${activeIndex}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, paletteOpen]);

  const handleInputKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) =>
        filtered.length ? (index + 1) % filtered.length : 0
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) =>
        filtered.length ? (index - 1 + filtered.length) % filtered.length : 0
      );
    }

    if (event.key === "Enter") {
      event.preventDefault();
      run(filtered[activeIndex]);
    }
  };

  const fabActions = [
    { label: "Add income", icon: Wallet, onClick: () => run(items[0]) },
    { label: "Add expense", icon: ReceiptText, onClick: () => run(items[1]) },
    { label: "Create budget", icon: PiggyBank, onClick: () => run(items[2]) },
    { label: "Search", icon: Search, onClick: openPalette, kbd: "Ctrl K" },
  ];

  return (
    <>
      {/* Click-away layer for the floating menu */}
      {menuOpen && (
        <button
          type="button"
          aria-label="Close quick actions"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 cursor-default"
        />
      )}

      {/* Floating quick-add button.
          Phones: sits above the bottom bar. Desktop: same spot as before. */}
      <div className="fixed bottom-24 right-4 z-40 flex flex-col items-end gap-3 md:bottom-6 md:right-6">
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial="hidden"
              animate="show"
              exit="hidden"
              variants={{
                hidden: { transition: { staggerChildren: 0.03 } },
                show: { transition: { staggerChildren: 0.05 } },
              }}
              className="flex flex-col items-end gap-2"
            >
              {fabActions.map((action) => {
                const Icon = action.icon;

                return (
                  <motion.button
                    key={action.label}
                    type="button"
                    variants={{
                      hidden: { opacity: 0, y: 12, scale: 0.92 },
                      show: { opacity: 1, y: 0, scale: 1 },
                    }}
                    transition={{ duration: 0.2 }}
                    whileHover={{ x: -4 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={action.onClick}
                    className="flex items-center gap-3 rounded-full border border-border bg-card py-2 pl-4 pr-2 text-sm font-semibold text-foreground shadow-lg shadow-navy/10 transition-colors hover:border-brand/50"
                  >
                    {action.label}

                    {action.kbd && (
                      <kbd className="hidden rounded border border-border px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:block">
                        {action.kbd}
                      </kbd>
                    )}

                    <span className="grid h-8 w-8 place-items-center rounded-full bg-brand/10 text-brand-dark dark:text-brand">
                      <Icon size={16} />
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Quick actions"
          aria-expanded={menuOpen}
          className="grid h-14 w-14 place-items-center rounded-full bg-brand text-navy shadow-xl shadow-emerald-500/30 transition-colors hover:bg-brand-dark hover:text-white"
        >
          <motion.span
            animate={{ rotate: menuOpen ? 45 : 0 }}
            transition={{ duration: 0.2 }}
            className="grid place-items-center"
          >
            <Plus size={26} strokeWidth={2.5} />
          </motion.span>
        </motion.button>
      </div>

      {/* Command palette */}
      <AnimatePresence>
        {paletteOpen && (
          <motion.div
            key="palette"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setPaletteOpen(false)}
            className="fixed inset-0 z-[90] flex items-start justify-center bg-slate-950/60 p-4 pt-[15vh] backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Search pages and actions"
              initial={{ opacity: 0, y: -20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            >
              {/* Search box */}
              <div className="flex items-center gap-3 border-b border-border px-4">
                <Search size={18} className="shrink-0 text-muted-foreground" />

                <input
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Search pages and actions..."
                  className="h-14 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />

                <kbd className="hidden rounded-md border border-border px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:block">
                  ESC
                </kbd>
              </div>

              {/* Results */}
              <div className="max-h-[340px] overflow-y-auto p-2">
                {filtered.length === 0 ? (
                  <p className="px-3 py-8 text-center text-sm text-muted-foreground">
                    No results found.
                  </p>
                ) : (
                  filtered.map((item, index) => {
                    const Icon = item.icon;
                    const active = index === activeIndex;
                    const showHeader =
                      index === 0 || filtered[index - 1].group !== item.group;

                    return (
                      <React.Fragment key={item.id}>
                        {showHeader && (
                          <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground first:pt-1">
                            {item.group}
                          </p>
                        )}

                        <button
                          id={`quick-item-${index}`}
                          type="button"
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => run(item)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                            active ? "bg-brand/10" : "bg-transparent"
                          }`}
                        >
                          <span
                            className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg transition-colors ${
                              active
                                ? "bg-brand text-navy"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            <Icon size={17} />
                          </span>

                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-foreground">
                              {item.label}
                            </span>

                            {item.hint && (
                              <span className="block text-xs text-muted-foreground">
                                {item.hint}
                              </span>
                            )}
                          </span>

                          {active && (
                            <CornerDownLeft
                              size={15}
                              className="shrink-0 text-brand"
                            />
                          )}
                        </button>
                      </React.Fragment>
                    );
                  })
                )}
              </div>

              {/* Footer hints */}
              <div className="flex items-center gap-4 border-t border-border bg-muted/40 px-4 py-2.5 text-[11px] text-muted-foreground">
                <span>↑ ↓ to move</span>
                <span>Enter to open</span>
                <span className="ml-auto">Esc to close</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}