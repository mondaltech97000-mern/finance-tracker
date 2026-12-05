
"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import Sidenav from "./_components/Sidenav";
import DashboardHeader from "./_components/DashboardHeader";

function DashboardLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Close mobile menu when navigating to another page
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">

      {/* Desktop Sidebar */}
      <div className="fixed left-0 top-0 z-40 hidden h-screen w-64 md:block">
        <Sidenav />
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      {/* Mobile Sidebar */}
      <div
        className={`fixed left-0 top-0 z-50 h-screen w-64 max-w-[85vw] bg-white shadow-xl transition-transform duration-300 dark:bg-gray-950 md:hidden ${
          mobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        <Sidenav />
      </div>

      {/* Main Dashboard Content */}
      <div className="min-h-screen min-w-0 md:ml-64">

        {/* Dashboard Header */}
        <DashboardHeader
          onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        />

        {/* Page Content */}
        <main className="min-w-0">
          {children}
        </main>

      </div>
    </div>
  );
}

export default DashboardLayout;
