"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

import { getCurrencySettings } from "../../settings/actions";

function BudgetItem({ budget, currency: currencyProp }) {
  const [currency, setCurrency] = useState(currencyProp || "INR");

  // Load user's saved currency preference
  // (skipped when the parent list already passes the currency in)
  useEffect(() => {
    if (currencyProp) return;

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
  }, [currencyProp]);

  if (!budget) return null;

  const activeCurrency = currencyProp || currency;

  const totalSpend = Number(budget.totalSpend || 0);
  const totalBudget = Number(budget.amount || 0);
  const remaining = totalBudget - totalSpend;

  const progress =
    totalBudget > 0 ? Math.min((totalSpend / totalBudget) * 100, 100) : 0;

  // Progress colour: green = safe, amber = almost used, red = fully used
  const barColor =
    progress >= 100
      ? "from-red-500 to-rose-400"
      : progress >= 80
        ? "from-amber-500 to-amber-400"
        : "from-brand to-teal-400";

  const percentColor =
    progress >= 100
      ? "text-expense"
      : progress >= 80
        ? "text-amber-600 dark:text-amber-400"
        : "text-brand-dark dark:text-brand";

  // Format amount using selected currency
  const formatAmount = (amount) => {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: activeCurrency,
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
      className="group relative flex h-full min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/40 hover:shadow-xl hover:shadow-emerald-500/10"
    >
      {/* Hover glow */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand/0 blur-2xl transition-all duration-500 group-hover:bg-brand/20" />

      {/* Header */}
      <div className="relative flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-2xl transition-all duration-300 group-hover:scale-110 group-hover:bg-brand/20">
            {budget.icon || "😊"}
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-foreground">
              {budget.name}
            </h2>

            <p className="text-xs text-muted-foreground">
              {budget.totalItem || 0} expenses
            </p>
          </div>
        </div>

        <ArrowUpRight
          size={19}
          className="shrink-0 text-muted-foreground transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-brand"
        />
      </div>

      {/* Budget Amount */}
      <div className="relative mt-3">
        <p className="text-xs font-medium text-muted-foreground">
          Total Budget
        </p>

        <h2 className="mt-1 text-xl font-bold text-foreground">
          {formatAmount(totalBudget)}
        </h2>
      </div>

      {/* Progress Bar */}
      <div className="relative mt-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground">
            Total Spent
          </p>

          <p className={`text-xs font-bold ${percentColor}`}>
            {progress.toFixed(1)}%
          </p>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1.1, delay: 0.2, ease: "easeOut" }}
            className={`h-full rounded-full bg-linear-to-r ${barColor}`}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="relative mt-3 flex items-center justify-between border-t border-border pt-3">
        {/* Spent */}
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Spent</p>

          <p className="mt-1 truncate text-sm font-semibold text-foreground">
            {formatAmount(totalSpend)}
          </p>
        </div>

        {/* Remaining */}
        <div className="min-w-0 text-right">
          <p className="text-xs text-muted-foreground">Remaining</p>

          <p
            className={`mt-1 truncate text-sm font-semibold ${
              remaining < 0 ? "text-expense" : "text-brand-dark dark:text-brand"
            }`}
          >
            {formatAmount(remaining)}
          </p>
        </div>
      </div>
    </Link>
  );
}

export default BudgetItem;