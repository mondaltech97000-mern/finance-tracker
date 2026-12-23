"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { Palette, Sun, Moon, Monitor, Check } from "lucide-react";
import { backgroundStorageKey } from "@/components/theme-provider";

const options = [
  { id: "light", label: "Light", description: "Clean and bright", icon: Sun },
  { id: "dark", label: "Dark", description: "Easy on the eyes", icon: Moon },
  {
    id: "system",
    label: "System",
    description: "Match your device",
    icon: Monitor,
  },
];

const backgroundOptions = [
  { id: "default", label: "Default" },
  { id: "blue", label: "Sky blue" },
  { id: "sage", label: "Sage green" },
  { id: "lavender", label: "Lavender" },
  { id: "sand", label: "Warm sand" },
  { id: "slate", label: "Slate" },
];

// Small preview of how each theme looks
function ThemePreview({ mode }) {
  const light = { page: "#F8FAFC", card: "#FFFFFF", line: "#CBD5E1" };
  const dark = { page: "#0F172A", card: "#1E293B", line: "#334155" };

  const render = (colors) => (
    <div
      className="flex h-full w-full gap-1.5 p-2"
      style={{ background: colors.page }}
    >
      <div className="w-1/4 rounded bg-[#0F172A] ring-1 ring-white/10" />
      <div className="flex flex-1 flex-col gap-1.5">
        <div
          className="h-3 w-2/3 rounded"
          style={{ background: colors.line }}
        />
        <div
          className="flex-1 rounded p-1.5"
          style={{ background: colors.card }}
        >
          <div className="h-1.5 w-full rounded-full bg-emerald-500" />
          <div
            className="mt-1.5 h-1.5 w-2/3 rounded-full"
            style={{ background: colors.line }}
          />
        </div>
      </div>
    </div>
  );

  if (mode === "system") {
    return (
      <div className="relative h-full w-full">
        <div className="absolute inset-0">{render(light)}</div>
        <div
          className="absolute inset-0"
          style={{ clipPath: "polygon(100% 0, 100% 100%, 0 100%)" }}
        >
          {render(dark)}
        </div>
      </div>
    );
  }

  return render(mode === "dark" ? dark : light);
}

export default function AppearanceSettings() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState("default");

  useEffect(() => {
    const savedBackground = localStorage.getItem(backgroundStorageKey);
    if (backgroundOptions.some((option) => option.id === savedBackground)) {
      setBackgroundColor(savedBackground);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const selectedBackground = backgroundOptions.find(
      (option) => option.id === backgroundColor,
    );

    if (selectedBackground.id === "default") {
      document.documentElement.removeAttribute("data-app-background");
    } else {
      document.documentElement.dataset.appBackground = selectedBackground.id;
    }

    localStorage.setItem(backgroundStorageKey, selectedBackground.id);
  }, [backgroundColor, mounted]);

  // Clean up the old "winter" theme if it is still saved in this browser
  useEffect(() => {
    if (theme === "winter") {
      setTheme("light");
    }
  }, [theme, setTheme]);

  if (!mounted) {
    return <div className="h-64 animate-pulse rounded-2xl bg-muted" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-brand/10 p-3">
          <Palette className="h-6 w-6 text-brand-dark dark:text-brand" />
        </div>

        <div>
          <h2 className="text-xl font-bold text-foreground">Appearance</h2>
          <p className="text-sm text-muted-foreground">
            Customize how your dashboard looks.
          </p>
        </div>
      </div>

      {/* Theme choices */}
      <div>
        <label className="mb-3 block text-sm font-semibold text-foreground">
          Choose your theme
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {options.map((option, index) => {
            const Icon = option.icon;
            const active = theme === option.id;

            return (
              <motion.button
                key={option.id}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setTheme(option.id)}
                aria-pressed={active}
                className={`relative rounded-2xl border p-3 text-left transition-colors duration-300 ${
                  active
                    ? "border-brand bg-brand/5 ring-2 ring-brand/30"
                    : "border-border bg-card hover:border-brand/40"
                }`}
              >
                <div className="h-24 overflow-hidden rounded-xl border border-border">
                  <ThemePreview mode={option.id} />
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <Icon
                    size={17}
                    className={active ? "text-brand" : "text-muted-foreground"}
                  />

                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {option.label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {option.description}
                    </p>
                  </div>
                </div>

                {active && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 20 }}
                    className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-brand text-navy shadow-md"
                  >
                    <Check size={14} strokeWidth={3} />
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      <div>
        <label
          htmlFor="background-color"
          className="mb-2 block text-sm font-semibold text-foreground"
        >
          Background color
        </label>
        <select
          id="background-color"
          value={backgroundColor}
          onChange={(event) => setBackgroundColor(event.target.value)}
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring sm:max-w-sm"
        >
          {backgroundOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-muted-foreground">
          Your background color is saved on this device and adapts to your theme.
        </p>
      </div>

      <p className="text-xs text-muted-foreground">
        Your theme choice is remembered the next time you visit.
      </p>
    </div>
  );
}