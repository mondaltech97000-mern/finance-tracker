
"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useAuth } from "@clerk/nextjs";

import {
  Settings,
  Palette,
  Coins,
  Bell,
  ShieldCheck,
  ChevronRight,
  Sparkles,
} from "lucide-react";

const defaultSnowSettings = {
  count: 150,
  wind: 0,
  enabled: false,
  leafCount: 35,
  leavesEnabled: false,
};

export default function AppearanceSettings() {
  const { theme, setTheme } = useTheme();
  const { isLoaded, isSignedIn, userId } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [snow, setSnow] = useState(defaultSnowSettings);

  // Load component after mounting
  useEffect(() => {
    setMounted(true);
  }, []);

  // Load animation settings for the signed-in user
  useEffect(() => {
    if (!isLoaded || !isSignedIn || !userId) {
      setSnow(defaultSnowSettings);
      return;
    }

    const storageKey = `winter-snow-settings-${userId}`;

    try {
      const saved = localStorage.getItem(storageKey);

      setSnow(
        saved
          ? {
              ...defaultSnowSettings,
              ...JSON.parse(saved),
            }
          : defaultSnowSettings
      );
    } catch (error) {
      console.error("Could not load animation settings:", error);
      setSnow(defaultSnowSettings);
    }
  }, [isLoaded, isSignedIn, userId]);

  // Keep winter theme from changing the normal app theme
  useEffect(() => {
    if (theme === "winter") {
      setTheme("light");
    }
  }, [theme, setTheme]);

  // Update and save animation settings
  const updateSnow = (newSettings) => {
    if (!isLoaded || !isSignedIn || !userId) return;

    setSnow(newSettings);

    const storageKey = `winter-snow-settings-${userId}`;

    try {
      localStorage.setItem(
        storageKey,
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

  if (!mounted) return null;

  return (
    <div className="space-y-6">

      {/* Appearance Section */}
      <div className="rounded-2xl border bg-white p-5 shadow-sm dark:bg-gray-900">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-purple-100 p-3 dark:bg-purple-900/30">
            <Palette className="h-5 w-5 text-purple-600" />
          </div>

          <div>
            <h2 className="text-lg font-semibold">
              Appearance
            </h2>

            <p className="text-sm text-gray-500">
              Customize how your dashboard looks
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium">
            Choose your theme
          </label>

          <div className="grid grid-cols-3 gap-3">
            {["light", "dark", "system"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTheme(item)}
                className={`rounded-xl border p-3 text-sm font-medium capitalize transition ${
                  theme === item
                    ? "border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
                    : "border-gray-200 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Animation Settings - Signed-in users only */}
      {isLoaded && isSignedIn && userId && (
        <div className="rounded-2xl border bg-white p-5 shadow-sm dark:bg-gray-900">

          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 dark:bg-blue-900/30">
              <Sparkles className="h-5 w-5 text-blue-600" />
            </div>

            <div>
              <h2 className="text-lg font-semibold">
                Background Animations
              </h2>

              <p className="text-sm text-gray-500">
                Enable or disable visual effects
              </p>
            </div>
          </div>

          {/* Snowfall */}
          <div className="space-y-4 border-b pb-5 dark:border-gray-700">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-medium">
                  Snowfall Effect
                </h3>

                <p className="text-sm text-gray-500">
                  Show falling snow on your dashboard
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
                aria-label="Toggle snowfall"
                aria-pressed={snow.enabled}
                className={`relative h-6 w-11 rounded-full transition ${
                  snow.enabled ? "bg-purple-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                    snow.enabled ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>

            {snow.enabled && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm text-gray-600 dark:text-gray-300">
                    Snowflake count
                  </label>

                  <span className="text-sm font-semibold">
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
                  className="w-full accent-purple-600"
                />

                <div className="flex items-center justify-between">
                  <label className="text-sm text-gray-600 dark:text-gray-300">
                    Wind strength
                  </label>

                  <span className="text-sm font-semibold">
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
                  className="w-full accent-purple-600"
                />
              </div>
            )}
          </div>

          {/* Falling Leaves */}
          <div className="space-y-4 pt-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-medium">
                  Falling Leaves Effect
                </h3>

                <p className="text-sm text-gray-500">
                  Show falling leaves on your dashboard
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
                aria-label="Toggle falling leaves"
                aria-pressed={snow.leavesEnabled}
                className={`relative h-6 w-11 rounded-full transition ${
                  snow.leavesEnabled
                    ? "bg-purple-600"
                    : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                    snow.leavesEnabled ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>

            {snow.leavesEnabled && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm text-gray-600 dark:text-gray-300">
                    Leaf count
                  </label>

                  <span className="text-sm font-semibold">
                    {snow.leafCount}
                  </span>
                </div>

                <input
                  type="range"
                  min="5"
                  max="150"
                  step="5"
                  value={snow.leafCount}
                  onChange={(e) =>
                    updateSnow({
                      ...snow,
                      leafCount: Number(e.target.value),
                    })
                  }
                  className="w-full accent-purple-600"
                />
              </div>
            )}
          </div>

          <p className="mt-5 text-xs text-gray-500">
            Your animation preferences are saved separately for your account on this browser.
          </p>
        </div>
      )}

      {/* Other Settings Sections */}
      <div className="rounded-2xl border bg-white p-5 shadow-sm dark:bg-gray-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-100 p-3 dark:bg-green-900/30">
              <Coins className="h-5 w-5 text-green-600" />
            </div>

            <div>
              <h2 className="font-semibold">Currency</h2>
              <p className="text-sm text-gray-500">
                Manage your preferred currency
              </p>
            </div>
          </div>

          <ChevronRight className="h-5 w-5 text-gray-400" />
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-5 shadow-sm dark:bg-gray-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-yellow-100 p-3 dark:bg-yellow-900/30">
              <Bell className="h-5 w-5 text-yellow-600" />
            </div>

            <div>
              <h2 className="font-semibold">Notifications</h2>
              <p className="text-sm text-gray-500">
                Manage notification preferences
              </p>
            </div>
          </div>

          <ChevronRight className="h-5 w-5 text-gray-400" />
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-5 shadow-sm dark:bg-gray-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 dark:bg-blue-900/30">
              <ShieldCheck className="h-5 w-5 text-blue-600" />
            </div>

            <div>
              <h2 className="font-semibold">Privacy & Security</h2>
              <p className="text-sm text-gray-500">
                Manage account security settings
              </p>
            </div>
          </div>

          <ChevronRight className="h-5 w-5 text-gray-400" />
        </div>
      </div>

    </div>
  );
}
