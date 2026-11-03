"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

function BudgetItem({ budget }) {
  if (!budget) return null;

  const totalSpend = Number(budget.totalSpend || 0);
  const totalBudget = Number(budget.amount || 0);
  const remaining = totalBudget - totalSpend;

  const progress =
    totalBudget > 0
      ? Math.min((totalSpend / totalBudget) * 100, 100)
      : 0;

  const formatAmount = (amount) => {
    return Number(amount).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });
  };

  return (
    <Link
      href={`/dashboard/expenses/${budget.id}`}
      className="
        group relative flex min-h-[220px] h-full flex-col justify-between
        overflow-hidden rounded-2xl
        border border-slate-200 bg-white
        p-4 shadow-sm
        hover:-translate-y-1
        hover:border-indigo-200
        hover:shadow-lg hover:shadow-indigo-100/50
        transition-all duration-300
      "
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="
              flex h-11 w-11 shrink-0 items-center justify-center
              rounded-xl bg-indigo-50
              text-2xl
              group-hover:scale-110 group-hover:bg-indigo-100
              transition-all duration-300
            "
          >
            {budget.icon || "😊"}
          </div>

          <div className="min-w-0">
            <h2 className="truncate font-bold text-slate-800 text-base">
              {budget.name}
            </h2>

            <p className="text-xs text-slate-400">
              {budget.totalItem || 0} expenses
            </p>
          </div>
        </div>

        <ArrowUpRight
          size={19}
          className="
            shrink-0 text-slate-400
            group-hover:text-indigo-600
            group-hover:translate-x-1
            group-hover:-translate-y-1
            transition-all duration-300
          "
        />
      </div>

      {/* Budget Amount */}
      <div className="mt-3">
        <p className="text-xs font-medium text-slate-400">
          Total Budget
        </p>

        <h2 className="mt-1 text-xl font-bold text-slate-800">
          ₹{formatAmount(totalBudget)}
        </h2>
      </div>

      {/* Progress Bar */}
      <div className="mt-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-medium text-slate-500">
            Total Spent
          </p>

          <p className="text-xs font-bold text-indigo-600">
            {progress.toFixed(1)}%
          </p>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="
              h-full rounded-full bg-indigo-600
              transition-[width] duration-1000
              ease-in-out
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
        "
      >
        <div className="min-w-0">
          <p className="text-xs text-slate-400">Spent</p>

          <p className="mt-1 truncate text-sm font-semibold text-slate-700">
            ₹{formatAmount(totalSpend)}
          </p>
        </div>

        <div className="min-w-0 text-right">
          <p className="text-xs text-slate-400">Remaining</p>

          <p
            className={`
              mt-1 truncate text-sm font-semibold
              ${remaining < 0
                ? "text-red-600"
                : "text-emerald-600"
              }
            `}
          >
            ₹{formatAmount(remaining)}
          </p>
        </div>
      </div>
    </Link>
  );
}

export default BudgetItem;