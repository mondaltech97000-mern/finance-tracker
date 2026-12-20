"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  BarChart3,
  AlertTriangle,
  PiggyBank,
  TrendingUp,
  CalendarClock,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

export const defaultNotificationSettings = {
  budgetAlerts: true,
  budgetThreshold: 80,
  overBudget: true,
  savingsMilestones: true,
  weeklySummary: false,
  incomeReminder: false,
};

export const getNotificationStorageKey = (userId) =>
  `notification-settings-${userId}`;

// Other parts of the app can use this to read the saved preferences
export function loadNotificationSettings(userId) {
  if (!userId) return defaultNotificationSettings;

  try {
    const saved = localStorage.getItem(getNotificationStorageKey(userId));

    return saved
      ? { ...defaultNotificationSettings, ...JSON.parse(saved) }
      : defaultNotificationSettings;
  } catch (error) {
    console.error("Could not load notification settings:", error);
    return defaultNotificationSettings;
  }
}

const thresholds = [50, 70, 80, 90];

const rows = [
  {
    key: "budgetAlerts",
    icon: BarChart3,
    title: "Budget usage alerts",
    description: "Get notified when a budget reaches a percentage you choose.",
    tone: "bg-brand/10 text-brand-dark dark:text-brand",
    hasThreshold: true,
  },
  {
    key: "overBudget",
    icon: AlertTriangle,
    title: "Over-budget warnings",
    description: "Get a warning as soon as you spend more than a budget.",
    tone: "bg-expense/10 text-expense",
  },
  {
    key: "savingsMilestones",
    icon: PiggyBank,
    title: "Savings milestones",
    description: "Celebrate when a savings goal reaches 50% and 100%.",
    tone: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  },
  {
    key: "weeklySummary",
    icon: TrendingUp,
    title: "Weekly spending summary",
    description: "A short recap of your income and spending every week.",
    tone: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
  {
    key: "incomeReminder",
    icon: CalendarClock,
    title: "Monthly income reminder",
    description: "A reminder at the start of each month to add your income.",
    tone: "bg-navy/5 text-navy dark:bg-white/10 dark:text-white",
  },
];

function Toggle({ checked, onChange, label, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 disabled:opacity-50 ${
        checked ? "bg-brand" : "bg-muted-foreground/30"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow ${
          checked ? "right-1" : "left-1"
        }`}
      />
    </button>
  );
}

export default function NotificationSettings() {
  const { isLoaded, userId } = useAuth();

  const [settings, setSettings] = useState(defaultNotificationSettings);
  const [ready, setReady] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  // Load saved preferences
  useEffect(() => {
    if (!isLoaded) return;

    setSettings(loadNotificationSettings(userId));
    setReady(true);
  }, [isLoaded, userId]);

  // Hide the "Saved" badge after a moment
  useEffect(() => {
    if (!savedFlash) return;

    const timer = setTimeout(() => setSavedFlash(false), 1600);

    return () => clearTimeout(timer);
  }, [savedFlash]);

  const persist = (next) => {
    setSettings(next);

    if (!userId) return;

    try {
      localStorage.setItem(
        getNotificationStorageKey(userId),
        JSON.stringify(next)
      );
      setSavedFlash(true);
    } catch (error) {
      console.error("Could not save notification settings:", error);
      toast.error("Unable to save your preferences.");
    }
  };

  const update = (patch) => persist({ ...settings, ...patch });

  const resetDefaults = () => {
    persist(defaultNotificationSettings);
    toast.success("Notification preferences reset.");
  };

  const enabledCount = rows.filter((row) => settings[row.key]).length;

  if (!ready) {
    return <div className="h-72 animate-pulse rounded-2xl bg-muted" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-brand/10 p-3">
            <Bell className="h-6 w-6 text-brand-dark dark:text-brand" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-foreground">
              Notification Settings
            </h2>
            <p className="text-sm text-muted-foreground">
              Choose which financial alerts and reminders you want.
            </p>
          </div>
        </div>

        <AnimatePresence>
          {savedFlash && (
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand-dark dark:text-brand"
            >
              <CheckCircle2 size={14} />
              Saved
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Summary */}
      <div className="flex items-center justify-between rounded-2xl bg-navy p-5 text-white">
        <div>
          <p className="text-sm text-slate-300">Active notifications</p>
          <p className="mt-1 text-3xl font-bold">
            {enabledCount}
            <span className="text-base font-medium text-slate-400">
              {" "}
              / {rows.length}
            </span>
          </p>
        </div>

        <div className="flex gap-1.5">
          {rows.map((row) => (
            <motion.span
              key={row.key}
              animate={{ scale: settings[row.key] ? 1 : 0.8 }}
              className={`h-2.5 w-2.5 rounded-full transition-colors duration-300 ${
                settings[row.key] ? "bg-brand" : "bg-white/20"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Notification rows */}
      <div className="space-y-3">
        {rows.map((row, index) => {
          const Icon = row.icon;
          const enabled = settings[row.key];

          return (
            <motion.div
              key={row.key}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.06 }}
              className={`rounded-2xl border p-4 transition-colors duration-300 ${
                enabled
                  ? "border-brand/30 bg-card"
                  : "border-border bg-card"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`rounded-xl p-2.5 ${row.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-foreground">
                    {row.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {row.description}
                  </p>
                </div>

                <Toggle
                  checked={enabled}
                  label={row.title}
                  onChange={() => update({ [row.key]: !enabled })}
                />
              </div>

              {/* Threshold picker */}
              <AnimatePresence initial={false}>
                {row.hasThreshold && enabled && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 border-t border-border pt-4">
                      <p className="mb-2 text-xs font-medium text-muted-foreground">
                        Alert me when a budget reaches
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {thresholds.map((value) => {
                          const active = settings.budgetThreshold === value;

                          return (
                            <button
                              key={value}
                              type="button"
                              onClick={() =>
                                update({ budgetThreshold: value })
                              }
                              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-all duration-200 active:scale-95 ${
                                active
                                  ? "border-brand bg-brand text-navy"
                                  : "border-border text-muted-foreground hover:border-brand/50 hover:text-foreground"
                              }`}
                            >
                              {value}%
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Preferences are saved on this device for your account.
        </p>

        <button
          type="button"
          onClick={resetDefaults}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:border-brand hover:text-brand active:scale-95"
        >
          <RotateCcw size={15} />
          Reset to defaults
        </button>
      </div>
    </div>
  );
}