
"use client";

import React, { useState } from "react";

import {
  Settings,
  Palette,
  Coins,
  Bell,
  ShieldCheck,
  ChevronRight,
  Sparkles,
} from "lucide-react";

import AppearanceSettings from "./_components/AppearanceSettings";
import CurrencySettings from "./_components/CurrencySettings";

const settingsSections = [
  {
    id: "appearance",
    title: "Appearance",
    description: "Customize how your Finance Tracker looks.",
    icon: Palette,
    color:
      "bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-400",
  },
  {
    id: "currency",
    title: "Currency",
    description: "Choose your preferred display currency.",
    icon: Coins,
    color:
      "bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400",
  },
  {
    id: "notifications",
    title: "Notifications",
    description: "Manage your financial alerts and reminders.",
    icon: Bell,
    color:
      "bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
  },
  {
    id: "security",
    title: "Security",
    description: "Manage your account security through Clerk.",
    icon: ShieldCheck,
    color:
      "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
  },
];

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("appearance");

  return (
    <div className="min-h-screen bg-slate-50 p-5 text-gray-900 transition-colors duration-300 dark:bg-gray-950 dark:text-gray-100 md:p-8">

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3 dark:bg-indigo-950">
            <Settings className="h-7 w-7 text-indigo-600 dark:text-indigo-400" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white md:text-3xl">
              Settings
            </h1>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Customize your Finance Tracker experience.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 p-3 dark:border-indigo-900 dark:bg-indigo-950/30">
          <Sparkles className="h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />

          <p className="text-sm text-indigo-700 dark:text-indigo-300">
            Personalize your dashboard and manage your financial preferences.
          </p>
        </div>
      </div>

      {/* Settings Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">

        {/* Navigation */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-900">

            <h2 className="px-3 py-3 text-xs font-bold tracking-wider text-gray-500 dark:text-gray-400">
              GENERAL SETTINGS
            </h2>

            <div className="space-y-2">
              {settingsSections.map((section) => {
                const Icon = section.icon;
                const isActive = activeSection === section.id;

                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSection(section.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`group flex w-full items-center gap-3 rounded-xl p-3 text-left transition-all duration-200 ${
                      isActive
                        ? "bg-indigo-50 ring-1 ring-indigo-100 dark:bg-indigo-950/50 dark:ring-indigo-900"
                        : "hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    <div
                      className={`rounded-lg p-2 transition-transform duration-200 group-hover:scale-105 ${section.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                        {section.title}
                      </h3>

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {section.description}
                      </p>
                    </div>

                    <ChevronRight
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isActive
                          ? "translate-x-0.5 text-indigo-600 dark:text-indigo-400"
                          : "text-gray-400"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-8">
          <div className="min-h-[400px] rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-colors duration-300 dark:border-gray-800 dark:bg-gray-900 md:p-8">

            {activeSection === "appearance" && (
              <AppearanceSettings />
            )}

            {activeSection === "currency" && (
              <CurrencySettings />
            )}

            {activeSection === "notifications" && (
              <div>
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-amber-100 p-3 dark:bg-amber-950">
                    <Bell className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      Notification Settings
                    </h2>

                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Manage your financial alerts and reminders.
                    </p>
                  </div>
                </div>

                <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
                  Notification preferences will be configured next.
                </p>
              </div>
            )}

            {activeSection === "security" && (
              <div>
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-100 p-3 dark:bg-blue-950">
                    <ShieldCheck className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      Security Settings
                    </h2>

                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Manage your account security through Clerk.
                    </p>
                  </div>
                </div>

                <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
                  Account security will be configured through Clerk.
                </p>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
