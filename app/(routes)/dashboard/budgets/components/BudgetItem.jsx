"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

import { getCurrencySettings } from "../../settings/actions";

function BudgetItem({ budget, currency: currencyProp }) {
  const [currency, setCurrency] = useState(currencyProp || "INR");

  // Load the user's currency only when the parent does not pass it in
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

  // Green = safe, amber = almost used, red = fully used
  const barColor =
    progress >= 100
      ? "bg-expense"
      : progress >= 80
        ? "bg-amber-500"
        : "bg-brand";

  const formatAmount = (amount) => {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: activeCurrency,
        maximumFractionDigits: 2,
      }).format(Number(amount) || 0);
    } catch (error) {
      return Number(amount || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      });
    }
  };

  return (
    <Link
      href={`/dashboard/expenses/${budget.id}`}
      className="flex h-full flex-col justify-between rounded-lg border border-border bg-card p-4 transition-colors hover:border-brand"
    >
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-muted text-2xl">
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

      {/* Budget amount */}
      <div className="mt-4">
        <p className="text-xs text-muted-foreground">Total Budget</p>
        <h2 className="mt-1 text-xl font-bold text-foreground">
          {formatAmount(totalBudget)}
        </h2>
      </div>

      {/* Progress */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Used</span>
          <span className="font-semibold text-foreground">
            {progress.toFixed(1)}%
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full rounded-full ${barColor}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Spent</p>
          <p className="mt-1 truncate text-sm font-semibold text-foreground">
            {formatAmount(totalSpend)}
          </p>
        </div>

        <div className="min-w-0 text-right">
          <p className="text-xs text-muted-foreground">Remaining</p>
          <p
            className={`mt-1 truncate text-sm font-semibold ${
              remaining < 0 ? "text-expense" : "text-income"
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