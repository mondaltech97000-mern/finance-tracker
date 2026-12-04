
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
  Snowflake,
  Leaf,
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

const defaultSnowSettings = {
  count: 150,
  wind: 0,
  enabled: true,
  leafCount: 35,
  leavesEnabled: false,
};

export default function AppearanceSettings() {
  const { theme, setTheme, systemTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [snow, setSnow] = useState(defaultSnowSettings);

  useEffect(() => {
    setMounted(true);

    try {
      const saved = localStorage.getItem("winter-snow-settings");

      if (saved) {
        setSnow({
          ...defaultSnowSettings,
          ...JSON.parse(saved),
        });
      }
    } catch {
      setSnow(defaultSnowSettings);
    }
  }, []);

  useEffect(() => {
    if (mounted && theme === "winter") {
      setTheme("light");
    }
  }, [mounted, theme, setTheme]);

  const updateSnow = (newSettings) => {
    setSnow(newSettings);

    try {
      localStorage.setItem(
        "winter-snow-settings",
        JSON.stringify(newSettings)
      );
    } catch (error) {
      console.error("Could not save animation settings:", error);
    }

    window.dispatchEvent(
      new CustomEvent("winter-settings-change", {
        detail: newSettings,
      })
    );
  };

  const activeTheme = theme || "light";

  return (
    <div className="space-y-7">
      {/* Appearance Heading */}
      <div>
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-indigo-600" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            Appearance
          </h3>
        </div>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Personalize your Finance Tracker.
        </p>
      </div>

      {/* Theme Selection */}
      <div>
        <h4 className="mb-4 text-sm font-semibold text-gray-800 dark:text-gray-200">
          Choose your theme
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

      {/* Snowfall Settings */}
      {mounted && (
        <>
          <div className="space-y-5 rounded-xl border border-sky-200 bg-sky-50/70 p-5 dark:border-sky-900 dark:bg-sky-950/30">
            <div className="flex items-center gap-2">
              <Snowflake className="h-5 w-5 text-sky-500" />
              <h4 className="font-semibold text-gray-900 dark:text-white">
                Snowfall Settings
              </h4>
            </div>

            {/* Snow Toggle */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  Falling Snow
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Turn snowfall on or off.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  updateSnow({
                    ...snow,
                    enabled: !snow.enabled,
                  })
                }
                className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${
                  snow.enabled ? "bg-sky-600" : "bg-gray-500"
                }`}
              >
                {snow.enabled ? "On" : "Off"}
              </button>
            </div>

            {/* Snow Amount */}
            <div>
              <div className="mb-2 flex justify-between">
                <label className="text-sm font-medium text-gray-900 dark:text-white">
                  Snow Amount
                </label>
                <span className="text-sm font-semibold text-sky-600">
                  {snow.count}
                </span>
              </div>

              <input
                type="range"
                min="10"
                max="500"
                step="10"
                value={snow.count}
                onChange={(e) =>
                  updateSnow({
                    ...snow,
                    count: Number(e.target.value),
                  })
                }
                className="w-full accent-sky-600"
              />
            </div>

            {/* Wind Strength */}
            <div>
              <div className="mb-2 flex justify-between">
                <label className="text-sm font-medium text-gray-900 dark:text-white">
                  Wind Strength
                </label>
                <span className="text-sm font-semibold text-sky-600">
                  {snow.wind}
                </span>
              </div>

              <input
                type="range"
                min="-3"
                max="3"
                step="0.5"
                value={snow.wind}
                onChange={(e) =>
                  updateSnow({
                    ...snow,
                    wind: Number(e.target.value),
                  })
                }
                className="w-full accent-sky-600"
              />

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Negative: left wind | Positive: right wind
              </p>
            </div>
          </div>

          {/* Falling Leaves Settings */}
          <div className="space-y-5 rounded-xl border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-900 dark:bg-amber-950/30">
            <div className="flex items-center gap-2">
              <Leaf className="h-5 w-5 text-amber-600" />
              <h4 className="font-semibold text-gray-900 dark:text-white">
                Falling Leaves Settings
              </h4>
            </div>

            {/* Leaves Toggle */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  Falling Leaves
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Turn the falling leaves animation on or off.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  updateSnow({
                    ...snow,
                    leavesEnabled: !snow.leavesEnabled,
                  })
                }
                className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${
                  snow.leavesEnabled ? "bg-amber-600" : "bg-gray-500"
                }`}
              >
                {snow.leavesEnabled ? "On" : "Off"}
              </button>
            </div>

            {/* Leaf Amount */}
            <div>
              <div className="mb-2 flex justify-between">
                <label className="text-sm font-medium text-gray-900 dark:text-white">
                  Leaf Amount
                </label>

                <span className="text-sm font-semibold text-amber-600">
                  {snow.leafCount}
                </span>
              </div>

              <input
                type="range"
                min="5"
                max="100"
                step="5"
                value={snow.leafCount}
                onChange={(e) =>
                  updateSnow({
                    ...snow,
                    leafCount: Number(e.target.value),
                  })
                }
                className="w-full accent-amber-600"
              />
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              You can enjoy falling snow and leaves together or separately.
              Both effects use the same wind setting.
            </p>
          </div>
        </>
      )}

      {/* Theme Information */}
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
