"use client";

import React, { Suspense, useEffect, useState } from "react";
import { UserProfile, useUser } from "@clerk/nextjs";
import { useTheme } from "next-themes";
import { motion, MotionConfig } from "framer-motion";
import { CalendarDays, Mail, ShieldCheck } from "lucide-react";

const lightVariables = {
  colorPrimary: "#10b981",
  colorPrimaryForeground: "#0f172a",
  colorTextOnPrimaryBackground: "#0f172a",
  colorBackground: "#ffffff",
  colorText: "#0f172a",
  colorTextSecondary: "#64748b",
  colorInputBackground: "#f8fafc",
  colorInputText: "#0f172a",
  colorDanger: "#ef4444",
  borderRadius: "0.75rem",
  fontFamily: "var(--font-outfit), sans-serif",
};

const darkVariables = {
  colorPrimary: "#10b981",
  colorPrimaryForeground: "#0f172a",
  colorTextOnPrimaryBackground: "#0f172a",
  colorBackground: "#1e293b",
  colorText: "#f8fafc",
  colorTextSecondary: "#94a3b8",
  colorInputBackground: "#0f172a",
  colorInputText: "#f8fafc",
  colorNeutral: "#f8fafc",
  colorDanger: "#f87171",
  borderRadius: "0.75rem",
  fontFamily: "var(--font-outfit), sans-serif",
};

function ProfileBanner() {
  const { isLoaded, user } = useUser();

  if (!isLoaded) {
    return <div className="h-36 animate-pulse rounded-2xl bg-muted" />;
  }

  const email = user?.primaryEmailAddress?.emailAddress;
  const verified = user?.primaryEmailAddress?.verification?.status === "verified";
  const name = user?.fullName || user?.username || "Your account";

  const joined = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-2xl bg-navy p-6 text-white shadow-lg shadow-navy/20 sm:p-8"
    >
      {/* Glows */}
      <motion.div
        animate={{ x: [0, 40, 0], y: [0, 20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-brand/30 blur-3xl"
      />
      <div className="pointer-events-none absolute -bottom-20 left-10 h-44 w-44 rounded-full bg-teal-400/15 blur-3xl" />

      <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
        {/* Avatar */}
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.25 }}
          className="shrink-0 rounded-full bg-linear-to-br from-brand to-teal-400 p-[3px] shadow-lg shadow-emerald-500/30"
        >
          {user?.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.imageUrl}
              alt={name}
              className="h-20 w-20 rounded-full border-2 border-navy object-cover sm:h-24 sm:w-24"
            />
          ) : (
            <div className="grid h-20 w-20 place-items-center rounded-full border-2 border-navy bg-navy text-3xl font-bold text-brand sm:h-24 sm:w-24">
              {name.charAt(0).toUpperCase()}
            </div>
          )}
        </motion.div>

        {/* Details */}
        <div className="min-w-0">
          <h2 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">
            {name}
          </h2>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            {email && (
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-200 ring-1 ring-white/10">
                <Mail size={13} className="shrink-0 text-brand" />
                <span className="truncate">{email}</span>
              </span>
            )}

            {verified && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-3 py-1.5 text-xs font-semibold text-brand ring-1 ring-brand/30">
                <ShieldCheck size={13} />
                Email verified
              </span>
            )}

            {joined && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-200 ring-1 ring-white/10">
                <CalendarDays size={13} className="text-brand" />
                Member since {joined}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ProfilePage() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  const appearance = {
    variables: isDark ? darkVariables : lightVariables,
    elements: {
      rootBox: "w-full",
      cardBox:
        "w-full max-w-5xl mx-auto rounded-2xl border border-border shadow-xl shadow-navy/5",
    },
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-hidden bg-background p-4 text-foreground sm:p-6 lg:p-8">
        {/* Soft background glows */}
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-brand/10 blur-[100px]" />
        <div className="pointer-events-none absolute left-1/4 top-1/2 h-72 w-72 rounded-full bg-teal-400/5 blur-[110px]" />

        <div className="relative mx-auto max-w-5xl space-y-7">
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              My Profile
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Manage your personal information and account security.
            </p>
          </motion.div>

          {/* Profile summary banner */}
          <ProfileBanner />

          {/* Clerk profile section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="flex justify-center"
          >
            <Suspense
              fallback={
                <div className="w-full animate-pulse rounded-2xl border border-border bg-card p-8 text-sm text-muted-foreground shadow-sm">
                  Loading profile...
                </div>
              }
            >
              <UserProfile
                key={isDark ? "dark" : "light"}
                path="/dashboard/profile"
                routing="path"
                appearance={appearance}
              />
            </Suspense>
          </motion.div>
        </div>
      </div>
    </MotionConfig>
  );
}

export default ProfilePage;