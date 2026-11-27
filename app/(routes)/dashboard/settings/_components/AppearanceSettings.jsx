
"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
  Sun,
  Moon,
  Monitor,
  Check,
  Palette,
  Sparkles,
} from "lucide-react";

const themes = [
  {
    id: "light",
    name: "Light Mode",
    description: "Clean and bright appearance.",
    icon: Sun,
    preview: "bg-white border-gray-200",
    sidebar: "bg-gray-100",
    content: "bg-gray-50",
    accent: "bg-indigo-500",
  },
  {
    id: "dark",
    name: "Dark Mode",
    description: "Comfortable for low-light environments.",
    icon: Moon,
    preview: "bg-gray-900 border-gray-700",
    sidebar: "bg-gray-800",
    content: "bg-gray-700",
    accent: "bg-indigo-400",
  },
  {
    id: "system",
    name: "System Default",
    description: "Automatically follows your device theme.",
    icon: Monitor,
    preview: "bg-gradient-to-r from-white to-gray-900 border-gray-300",
    sidebar: "bg-gray-300",
    content: "bg-gray-500",
    accent: "bg-indigo-500",
  },
];

export default function AppearanceSettings() {
  const { theme, setTheme, systemTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeTheme = theme || "light";

  return (
    <div className="space-y-7">
      {/* Heading */}
      <div>
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-indigo-600" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            Appearance
          </h3>
        </div>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Personalize the look and feel of your Finance Tracker.
        </p>
      </div>

      {/* Theme Selection */}
      <div>
        <h4 className="mb-4 text-sm font-semibold text-gray-800 dark:text-gray-200">
          Choose your theme
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {themes.map((item) => {
            const Icon = item.icon;
            const isActive = mounted && activeTheme === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTheme(item.id)}
                className={`group rounded-xl border-2 p-3 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${
                  isActive
                    ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30"
                    : "border-gray-200 bg-white hover:border-indigo-200 dark:border-gray-700 dark:bg-gray-900"
                }`}
              >
                {/* Theme Preview */}
                <div
                  className={`relative flex h-24 overflow-hidden rounded-lg border ${item.preview}`}
                >
                  <div className={`w-1/4 ${item.sidebar}`} />
                  <div className="flex flex-1 flex-col gap-2 p-2">
                    <div className={`h-2 w-2/3 rounded ${item.content}`} />
                    <div className={`h-2 w-full rounded ${item.content}`} />
                    <div className={`h-5 w-1/2 rounded ${item.accent}`} />
                  </div>

                  {isActive && (
                    <div className="absolute right-2 top-2 rounded-full bg-indigo-600 p-1 text-white">
                      <Check className="h-3 w-3" />
                    </div>
                  )}
                </div>

                {/* Theme Details */}
                <div className="mt-4 flex items-center gap-2">
                  <Icon
                    className={`h-4 w-4 ${
                      isActive
                        ? "text-indigo-600"
                        : "text-gray-500 dark:text-gray-400"
                    }`}
                  />

                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    {item.name}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-5 text-gray-500 dark:text-gray-400">
                  {item.description}
                </p>

                {isActive && (
                  <p className="mt-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    Currently selected
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Theme Information */}
      <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 dark:border-indigo-900 dark:bg-indigo-950/30">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-white p-2 dark:bg-gray-800">
            <Sparkles className="h-5 w-5 text-indigo-600" />
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
              Theme Preferences
            </h4>

            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {mounted
                ? activeTheme === "system"
                  ? `Your theme follows your device preference (${systemTheme || "detecting"}).`
                  : `Your ${activeTheme} theme is currently active.`
                : "Loading your theme preference..."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
