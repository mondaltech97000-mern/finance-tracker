
import React, { Suspense } from "react";
import { UserProfile } from "@clerk/nextjs";

function ProfilePage() {
  return (
    <div className="min-h-screen bg-slate-50 p-5 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100 md:p-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100 md:text-3xl">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
          Manage your personal information and account security.
        </p>
      </div>

      {/* Profile Section */}
      <div className="flex justify-center">
        <Suspense
          fallback={
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-sm text-gray-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              Loading profile...
            </div>
          }
        >
          <UserProfile
            path="/dashboard/profile"
            routing="path"
          />
        </Suspense>
      </div>
    </div>
  );
}

export default ProfilePage;
