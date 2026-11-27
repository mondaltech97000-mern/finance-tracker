
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { getCurrencySettings } from "../../settings/actions";

function BudgetItem({ budget }) {
  const [currency, setCurrency] = useState("INR");

  // Load user's saved currency preference
  useEffect(() => {
    let isMounted = true;

    const loadCurrency = async () => {
      try {
        const result = await getCurrencySettings();

        if (isMounted && result?.success) {
          setCurrency(result.currency || "INR");
        }
      } catch (error) {
        console.error("Budget item currency loading error:", error);
      }
    };

    loadCurrency();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!budget) return null;

  const totalSpend = Number(budget.totalSpend || 0);
  const totalBudget = Number(budget.amount || 0);
  const remaining = totalBudget - totalSpend;

  const progress =
    totalBudget > 0
      ? Math.min((totalSpend / totalBudget) * 100, 100)
      : 0;

  // Format amount using selected currency
  const formatAmount = (amount) => {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }).format(Number(amount) || 0);
    } catch (error) {
      console.error("Currency formatting error:", error);

      return Number(amount || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      });
    }
  };

  return (
    <Link
      href={`/dashboard/expenses/${budget.id}`}
      className="
        group relative flex min-h-[220px] h-full flex-col justify-between
        overflow-hidden rounded-2xl
        border border-slate-200 bg-white
        p-4 shadow-sm
        transition-all duration-300
        hover:-translate-y-1
        hover:border-indigo-200
        hover:shadow-lg hover:shadow-indigo-100/50
        dark:border-gray-800 dark:bg-gray-900
        dark:hover:border-indigo-500/50
        dark:hover:shadow-indigo-950/30
      "
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="
              flex h-11 w-11 shrink-0 items-center justify-center
              rounded-xl bg-indigo-50 text-2xl
              transition-all duration-300
              group-hover:scale-110 group-hover:bg-indigo-100
              dark:bg-indigo-500/15
              dark:group-hover:bg-indigo-500/25
            "
          >
            {budget.icon || "😊"}
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-slate-800 dark:text-gray-100">
              {budget.name}
            </h2>

            <p className="text-xs text-slate-400 dark:text-gray-500">
              {budget.totalItem || 0} expenses
            </p>
          </div>
        </div>

        <ArrowUpRight
          size={19}
          className="
            shrink-0 text-slate-400
            transition-all duration-300
            group-hover:translate-x-1
            group-hover:-translate-y-1
            group-hover:text-indigo-600
            dark:text-gray-500
            dark:group-hover:text-indigo-400
          "
        />
      </div>

      {/* Budget Amount */}
      <div className="mt-3">
        <p className="text-xs font-medium text-slate-400 dark:text-gray-500">
          Total Budget
        </p>

        <h2 className="mt-1 text-xl font-bold text-slate-800 dark:text-gray-100">
          {formatAmount(totalBudget)}
        </h2>
      </div>

      {/* Progress Bar */}
      <div className="mt-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-medium text-slate-500 dark:text-gray-400">
            Total Spent
          </p>

          <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
            {progress.toFixed(1)}%
          </p>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-gray-800">
          <div
            className="
              h-full rounded-full bg-indigo-600
              transition-[width] duration-1000 ease-in-out
              dark:bg-indigo-500
            "
            style={{
              width: `${progress}%`,
            }}
          />
        </div>
      </div>

      {/* Footer */}
      <div
        className="
          mt-3 flex items-center justify-between
          border-t border-slate-100 pt-3
          dark:border-gray-800
        "
      >
        {/* Spent */}
        <div className="min-w-0">
          <p className="text-xs text-slate-400 dark:text-gray-500">
            Spent
          </p>

          <p className="mt-1 truncate text-sm font-semibold text-slate-700 dark:text-gray-200">
            {formatAmount(totalSpend)}
          </p>
        </div>

        {/* Remaining */}
        <div className="min-w-0 text-right">
          <p className="text-xs text-slate-400 dark:text-gray-500">
            Remaining
          </p>

          <p
            className={`
              mt-1 truncate text-sm font-semibold
              ${
                remaining < 0
                  ? "text-red-600 dark:text-red-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }
            `}
          >
            {formatAmount(remaining)}
          </p>
        </div>
      </div>
    </Link>
  );
}

export default BudgetItem;
