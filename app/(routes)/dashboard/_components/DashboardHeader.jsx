
"use client";

import React from "react";
import { UserButton } from "@clerk/nextjs";
import { Menu } from "lucide-react";

function DashboardHeader({ onMenuClick }) {
  return (
    <div
      className="
        sticky top-0 z-30
        flex items-center justify-between
        border-b border-gray-200
        bg-white p-4 shadow-sm
        transition-colors duration-300

        dark:border-gray-800
        dark:bg-gray-950
        dark:shadow-black/20
      "
    >
      {/* Mobile Hamburger Button */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
        className="
          flex h-10 w-10 items-center justify-center
          rounded-lg border border-gray-200
          text-gray-700 transition
          hover:bg-gray-100
          md:hidden

          dark:border-gray-700
          dark:text-white
          dark:hover:bg-gray-800
        "
      >
        <Menu size={23} />
      </button>

      {/* Header Content */}
      <div className="flex-1" />

      {/* Clerk User Profile */}
      <div className="flex items-center">
        <UserButton />
      </div>
    </div>
  );
}

export default DashboardHeader;
