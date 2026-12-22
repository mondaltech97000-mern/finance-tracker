"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

import { getCurrencySettings } from "../settings/actions";
import FinanceBarChart from "./FinanceBarChart";

const formatDate = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
};

const getDateParts = (date) => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "numeric",
    year: "numeric",
  }).formatToParts(new Date(date));

  return {
    day: Number(parts.find((part) => part.type === "day").value),
    month: Number(parts.find((part) => part.type === "month").value),
    year: Number(parts.find((part) => part.type === "year").value),
  };
};

function DashboardContent({
  userName,
  month,
  year,
  currentMonth,
  currentYear,
  budgets = [],
  expenses = [],
  incomes = [],
}) {
  const router = useRouter();
  const [currency, setCurrency] = useState("INR");

  useEffect(() => {
    let isMounted = true;

    async function loadCurrency() {
      try {
        const result = await getCurrencySettings();

        if (isMounted && result?.success) {
          setCurrency(result.currency || "INR");
        }
      } catch (error) {
        console.error("Currency loading error:", error);
      }
    }

    loadCurrency();

    return () => {
      isMounted = false;
    };
  }, []);

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

  const monthName = new Date(year, month - 1).toLocaleString("en-IN", {
    month: "long",
  });

  // ---------------- Totals ----------------
  const totalBudget = useMemo(
    () => budgets.reduce((sum, b) => sum + Number(b.amount || 0), 0),
    [budgets]
  );

  const totalSpent = useMemo(
    () => expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [expenses]
  );

  const totalIncome = useMemo(
    () => incomes.reduce((sum, i) => sum + Number(i.amount || 0), 0),
    [incomes]
  );

  const remaining = totalBudget - totalSpent;
  const netBalance = totalIncome - totalSpent;

  const spendingPercentage =
    totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

  // ---------------- Category progress ----------------
  const categories = useMemo(() => {
    return budgets.map((budget) => {
      const spent = expenses
        .filter((e) => Number(e.budgetId) === Number(budget.id))
        .reduce((sum, e) => sum + Number(e.amount || 0), 0);

      const amount = Number(budget.amount || 0);
      const percentage = amount > 0 ? Math.min((spent / amount) * 100, 100) : 0;

      return { ...budget, spent, percentage };
    });
  }, [budgets, expenses]);

  // ---------------- Weekly chart data ----------------
  const weeklyData = useMemo(() => {
    const weeks = [
      { label: "Week 1", income: 0, expense: 0 },
      { label: "Week 2", income: 0, expense: 0 },
      { label: "Week 3", income: 0, expense: 0 },
      { label: "Week 4", income: 0, expense: 0 },
      { label: "Week 5", income: 0, expense: 0 },
    ];

    expenses.forEach((expense) => {
      const date = getDateParts(expense.createdAt);

      if (date.month === month && date.year === year) {
        const index = Math.min(Math.floor((date.day - 1) / 7), 4);
        weeks[index].expense += Number(expense.amount || 0);
      }
    });

    incomes.forEach((income) => {
      const date = getDateParts(income.receivedAt);

      if (date.month === month && date.year === year) {
        const index = Math.min(Math.floor((date.day - 1) / 7), 4);
        weeks[index].income += Number(income.amount || 0);
      }
    });

    return weeks;
  }, [expenses, incomes, month, year]);

  // ---------------- Recent transactions ----------------
  const recentExpenses = useMemo(
    () =>
      [...expenses]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 8),
    [expenses]
  );

  const getCategoryName = (budgetId) =>
    budgets.find((b) => Number(b.id) === Number(budgetId))?.name ||
    "Uncategorized";

  // ---------------- Month navigation ----------------
  const isCurrentMonth = month === currentMonth && year === currentYear;

  const goToPreviousMonth = () => {
    const nextMonth = month === 1 ? 12 : month - 1;
    const nextYear = month === 1 ? year - 1 : year;
    router.push(`/dashboard?month=${nextMonth}&year=${nextYear}`);
  };

  const goToNextMonth = () => {
    if (isCurrentMonth) return;

    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;

    if (
      nextYear > currentYear ||
      (nextYear === currentYear && nextMonth > currentMonth)
    ) {
      return;
    }

    router.push(`/dashboard?month=${nextMonth}&year=${nextYear}`);
  };

  const summaryCards = [
    {
      title: "Income",
      value: formatMoney(totalIncome),
      note: `${incomes.length} entries this month`,
      color: "text-income",
    },
    {
      title: "Total Budget",
      value: formatMoney(totalBudget),
      note: `${budgets.length} categories`,
      color: "text-foreground",
    },
    {
      title: "Total Spent",
      value: formatMoney(totalSpent),
      note: `${spendingPercentage.toFixed(1)}% of budget used`,
      color: "text-expense",
    },
    {
      title: "Remaining Budget",
      value: formatMoney(remaining),
      note: remaining >= 0 ? "Available to spend" : "Over budget",
      color: remaining >= 0 ? "text-income" : "text-expense",
    },
    {
      title: "Transactions",
      value: String(expenses.length),
      note: "Expenses this month",
      color: "text-foreground",
    },
  ];

  return (
    <div className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            Welcome back, {userName}!
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Here is a summary of your money.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
          <button
            onClick={goToPreviousMonth}
            className="rounded-md p-2 text-muted-foreground hover:bg-muted"
            aria-label="Previous month"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="flex min-w-[140px] items-center justify-center gap-2 text-sm font-semibold">
            <CalendarDays size={16} className="text-brand" />
            {monthName} {year}
          </div>

          <button
            onClick={goToNextMonth}
            disabled={isCurrentMonth}
            className="rounded-md p-2 text-muted-foreground hover:bg-muted disabled:opacity-30"
            aria-label="Next month"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {summaryCards.map((card) => (
          <div
            key={card.title}
            className="rounded-lg border border-border bg-card p-4"
          >
            <p className="text-sm text-muted-foreground">{card.title}</p>
            <p className={`mt-1 text-2xl font-bold ${card.color}`}>
              {card.value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{card.note}</p>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="rounded-lg border border-border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Income vs Expenses
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Weekly comparison for {monthName}. Net balance:{" "}
              <span
                className={`font-semibold ${
                  netBalance >= 0 ? "text-income" : "text-expense"
                }`}
              >
                {formatMoney(netBalance)}
              </span>
            </p>
          </div>

          <div className="flex gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-brand" />
              Income
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-expense" />
              Expenses
            </span>
          </div>
        </div>

        <div className="mt-5">
          <FinanceBarChart
            data={weeklyData}
            series={[
              { key: "income", name: "Income", color: "#10b981" },
              { key: "expense", name: "Expenses", color: "#ef4444" },
            ]}
            formatValue={formatMoney}
          />
        </div>
      </div>

      {/* Budget categories */}
      <div className="rounded-lg border border-border bg-card p-5">
        <h2 className="text-lg font-bold text-foreground">Budget Categories</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          How much of each budget is used.
        </p>

        {categories.length > 0 ? (
          <div className="mt-5 space-y-5">
            {categories.map((category) => (
              <div key={category.id}>
                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold text-foreground">
                    {category.icon || "💰"} {category.name}
                  </span>
                  <span className="text-muted-foreground">
                    {formatMoney(category.spent)} /{" "}
                    {formatMoney(category.amount)}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${
                      category.percentage >= 100
                        ? "bg-expense"
                        : category.percentage >= 80
                          ? "bg-amber-500"
                          : "bg-brand"
                    }`}
                    style={{ width: `${category.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No budgets yet. Create a budget to start tracking.
          </p>
        )}
      </div>

      {/* Recent transactions */}
      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border p-5">
          <h2 className="text-lg font-bold text-foreground">
            Recent Transactions
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your latest expenses for {monthName}.
          </p>
        </div>

        {recentExpenses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="bg-muted text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Expense</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {recentExpenses.map((expense) => (
                  <tr key={expense.id}>
                    <td className="whitespace-nowrap px-5 py-3 text-muted-foreground">
                      {formatDate(expense.createdAt)}
                    </td>
                    <td className="px-5 py-3 font-medium text-foreground">
                      {expense.name}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {getCategoryName(expense.budgetId)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right font-semibold text-expense">
                      - {formatMoney(expense.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-8 text-center text-sm text-muted-foreground">
            No transactions yet.
          </p>
        )}
      </div>
    </div>
  );
}

export default DashboardContent;