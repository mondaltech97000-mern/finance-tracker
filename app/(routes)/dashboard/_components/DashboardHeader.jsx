
"use client";

import React from "react";
import { UserButton } from "@clerk/nextjs";

function DashboardHeader() {
  return (
    <div
      className="
        flex justify-between items-center
        border-b border-gray-200
        bg-white p-5 shadow-sm
        transition-colors duration-300

        dark:border-gray-800
        dark:bg-gray-950
        dark:shadow-black/20
      "
    >
      <div>
        {/* Header content can be added here later */}
      </div>

      <div className="flex items-center">
        <UserButton />
      </div>
    </div>
  );
}

export default DashboardHeader;
