"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";

import {
  Settings,
  Palette,
  Coins,
  Bell,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  UserRound,
  ArrowUpRight,
} from "lucide-react";

import AppearanceSettings from "./_components/AppearanceSettings";
import CurrencySettings from "./_components/CurrencySettings";
import NotificationSettings from "./_components/NotificationSettings";

const settingsSections = [
  {
    id: "appearance",
    title: "Appearance",
    description: "Customize how your Finance Tracker looks.",
    icon: Palette,
  },
  {
    id: "currency",
    title: "Currency",
    description: "Choose your preferred display currency.",
    icon: Coins,
  },
  {
    id: "notifications",
    title: "Notifications",
    description: "Manage your financial alerts and reminders.",
    icon: Bell,
  },
  {
    id: "security",
    title: "Security",
    description: "Manage your account security through Clerk.",
    icon: ShieldCheck,
  },
];

function SecuritySettings() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-brand/10 p-3">
          <ShieldCheck className="h-6 w-6 text-brand-dark dark:text-brand" />
        </div>

        <div>
          <h2 className="text-xl font-bold text-foreground">
            Security Settings
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage your account security through Clerk.
          </p>
        </div>
      </div>

      <Link
        href="/dashboard/profile"
        className="group relative flex items-center gap-4 overflow-hidden rounded-2xl bg-navy p-5 text-white shadow-lg shadow-navy/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/20"
      >
        <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-brand/30 blur-2xl transition-transform duration-500 group-hover:scale-150" />

        <div className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand text-navy">
          <UserRound size={24} />
        </div>

        <div className="relative min-w-0 flex-1">
          <h3 className="font-bold">Open your profile</h3>
          <p className="mt-0.5 text-sm text-slate-300">
            Manage your password, email and sign-in methods.
          </p>
        </div>

        <ArrowUpRight
          size={20}
          className="relative shrink-0 text-brand transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
        />
      </Link>

      <p className="text-sm text-muted-foreground">
        Your sign-in and account security are handled by Clerk, so your
        password is never stored in this app.
      </p>
    </div>
  );
}

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("appearance");

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-hidden bg-background p-4 text-foreground sm:p-6 lg:p-8">
        {/* Soft background glows */}
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-brand/10 blur-[100px]" />
        <div className="pointer-events-none absolute left-1/4 top-1/2 h-72 w-72 rounded-full bg-teal-400/5 blur-[110px]" />

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-brand/10 p-3">
              <Settings className="h-7 w-7 text-brand-dark dark:text-brand" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                Settings
              </h1>

              <p className="mt-1 text-sm text-muted-foreground">
                Customize your Finance Tracker experience.
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 rounded-xl border border-brand/20 bg-brand/5 p-3">
            <Sparkles className="h-5 w-5 shrink-0 text-brand" />

            <p className="text-sm text-brand-dark dark:text-brand">
              Personalize your dashboard and manage your financial
              preferences.
            </p>
          </div>
        </motion.div>

        {/* Settings Layout */}
        <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Navigation */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="self-start lg:sticky lg:top-24 lg:col-span-4"
          >
            <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
              <h2 className="px-3 py-3 text-xs font-bold tracking-wider text-muted-foreground">
                GENERAL SETTINGS
              </h2>

              <div className="space-y-1.5">
                {settingsSections.map((section) => {
                  const Icon = section.icon;
                  const isActive = activeSection === section.id;

                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => setActiveSection(section.id)}
                      aria-current={isActive ? "page" : undefined}
                      className="group relative flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors duration-200 hover:bg-muted/60"
                    >
                      {isActive && (
                        <motion.span
                          layoutId="settings-active"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-xl bg-brand/10 ring-1 ring-brand/30"
                        />
                      )}

                      <div
                        className={`relative rounded-lg p-2 transition-all duration-200 group-hover:scale-105 ${
                          isActive
                            ? "bg-brand text-navy shadow-md shadow-emerald-500/25"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      <div className="relative min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-foreground">
                          {section.title}
                        </h3>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {section.description}
                        </p>
                      </div>

                      <ChevronRight
                        className={`relative h-4 w-4 shrink-0 transition-all duration-200 ${
                          isActive
                            ? "translate-x-0.5 text-brand"
                            : "text-muted-foreground"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Settings Content */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-8"
          >
            <div className="min-h-[400px] rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSection}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  {activeSection === "appearance" && <AppearanceSettings />}
                  {activeSection === "currency" && <CurrencySettings />}
                  {activeSection === "notifications" && (
                    <NotificationSettings />
                  )}
                  {activeSection === "security" && <SecuritySettings />}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </MotionConfig>
  );
}