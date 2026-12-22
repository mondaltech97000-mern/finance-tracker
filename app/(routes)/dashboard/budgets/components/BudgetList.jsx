"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { getMonthlyIncome } from "../../income/actions";
import { getCurrencySettings } from "../../settings/actions";

import CreateBudget from "./CreateBudget";
import BudgetItem from "./BudgetItem";

// Current month and year in India time
const getIndiaDate = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    month: "numeric",
    year: "numeric",
  }).formatToParts(new Date());

  return {
    month: Number(parts.find((p) => p.type === "month").value),
    year: Number(parts.find((p) => p.type === "year").value),
  };
};

const formatCurrency = (amount, currency = "INR") => {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  } catch (error) {
    return new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  }
};

function BudgetList() {
  const currentDate = useMemo(() => getIndiaDate(), []);

  const [currency, setCurrency] = useState("INR");
  const [selectedMonth, setSelectedMonth] = useState(currentDate.month);
  const [selectedYear, setSelectedYear] = useState(currentDate.year);

  const [budgetList, setBudList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [monthlyIncome, setMonthlyIncome] = useState(0);

  const { user, isLoaded } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  const monthName = useMemo(
    () =>
      new Date(selectedYear, selectedMonth - 1).toLocaleString("en-IN", {
        month: "long",
      }),
    [selectedMonth, selectedYear]
  );

  // Load saved currency
  useEffect(() => {
    let isMounted = true;

    const loadCurrency = async () => {
      try {
        const result = await getCurrencySettings();

        if (isMounted && result?.success) {
          setCurrency(result.currency || "INR");
        }
      } catch (error) {
        console.error("Currency loading error:", error);
      }
    };

    loadCurrency();

    return () => {
      isMounted = false;
    };
  }, []);

  // Load budgets and income for the selected month
  const getBudgetList = useCallback(async () => {
    if (!email) {
      setBudList([]);
      setMonthlyIncome(0);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/budgets?email=${encodeURIComponent(email)}` +
          `&month=${selectedMonth}&year=${selectedYear}`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error("Unable to load budgets");
      }

      const data = await response.json();
      setBudList(Array.isArray(data) ? data : []);

      try {
        const incomeResult = await getMonthlyIncome(
          selectedMonth,
          selectedYear
        );

        setMonthlyIncome(
          incomeResult?.success ? Number(incomeResult.totalIncome) || 0 : 0
        );
      } catch (incomeError) {
        console.error("Monthly Income Error:", incomeError);
        setMonthlyIncome(0);
      }
    } catch (error) {
      console.error("Budget List Error:", error);
      setError("Unable to load your budgets. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [email, selectedMonth, selectedYear]);

  useEffect(() => {
    if (!isLoaded) return;

    getBudgetList();
  }, [isLoaded, getBudgetList]);

  // Totals
  const totalBudget = budgetList.reduce(
    (sum, budget) => sum + Number(budget.amount || 0),
    0
  );

  const totalSpent = budgetList.reduce(
    (sum, budget) => sum + Number(budget.totalSpend || 0),
    0
  );

  const remaining = totalBudget - totalSpent;

  // Month navigation (cannot go past the current month)
  const changeMonth = (direction) => {
    const nextDate = new Date(selectedYear, selectedMonth - 1 + direction, 1);

    if (nextDate > new Date(currentDate.year, currentDate.month - 1, 1)) {
      return;
    }

    setSelectedMonth(nextDate.getMonth() + 1);
    setSelectedYear(nextDate.getFullYear());
  };

  const years = Array.from(
    { length: 6 },
    (_, index) => currentDate.year - index
  );

  const isCurrentMonth =
    selectedMonth === currentDate.month && selectedYear === currentDate.year;

  const formatMoney = (value) => formatCurrency(value, currency);

  const selectClass =
    "h-10 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground outline-none focus:border-brand";

  const navButtonClass =
    "flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-30";

  const summary = [
    { title: "Income", value: formatMoney(monthlyIncome), color: "text-income" },
    { title: "Total Budget", value: formatMoney(totalBudget), color: "text-foreground" },
    { title: "Total Spent", value: formatMoney(totalSpent), color: "text-expense" },
    {
      title: "Remaining",
      value: formatMoney(remaining),
      color: remaining < 0 ? "text-expense" : "text-income",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Manage Your Budgets
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Track and manage your monthly spending in one place.
          </p>
        </div>

        <div>
          {isCurrentMonth ? (
            <CreateBudget refreshData={getBudgetList} />
          ) : (
            <p className="text-sm text-muted-foreground">
              Select the current month to create a new budget.
            </p>
          )}
        </div>
      </div>

      {/* Month selector */}
      <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-xl font-bold text-foreground">
          {monthName} {selectedYear}
        </h3>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            className={navButtonClass}
            aria-label="Previous month"
          >
            <ArrowLeft size={18} />
          </button>

          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className={selectClass}
          >
            {Array.from({ length: 12 }, (_, index) => {
              const month = index + 1;

              return (
                <option
                  key={month}
                  value={month}
                  disabled={
                    selectedYear === currentDate.year &&
                    month > currentDate.month
                  }
                >
                  {new Date(2000, index).toLocaleString("en-IN", {
                    month: "long",
                  })}
                </option>
              );
            })}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => {
              const year = Number(e.target.value);
              setSelectedYear(year);

              if (year === currentDate.year) {
                setSelectedMonth((month) =>
                  Math.min(month, currentDate.month)
                );
              }
            }}
            className={selectClass}
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => changeMonth(1)}
            disabled={isCurrentMonth}
            className={navButtonClass}
            aria-label="Next month"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map((card) => (
          <div
            key={card.title}
            className="rounded-lg border border-border bg-card p-4"
          >
            <p className="text-sm text-muted-foreground">{card.title}</p>
            <p className={`mt-1 text-2xl font-bold ${card.color}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {monthlyIncome === 0 && !loading && (
        <p className="text-sm text-muted-foreground">
          No income recorded for {monthName} {selectedYear}.{" "}
          <Link
            href="/dashboard/income"
            className="font-semibold text-brand-dark underline"
          >
            Add income
          </Link>
        </p>
      )}

      {/* List heading */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            {monthName} Budgets
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your budgets and spending for {monthName} {selectedYear}.
          </p>
        </div>

        <span className="rounded-full bg-muted px-3 py-1.5 text-xs font-semibold text-foreground">
          {budgetList.length} Budgets
        </span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-[200px] animate-pulse rounded-lg border border-border bg-card"
            />
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-lg border border-expense/30 bg-expense/10 p-5 text-center">
          <p className="text-sm text-expense">{error}</p>

          <button
            type="button"
            onClick={getBudgetList}
            className="mt-3 font-semibold text-expense underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Budget cards */}
      {!loading && !error && budgetList.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {budgetList.map((budget) => (
            <BudgetItem key={budget.id} budget={budget} currency={currency} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && budgetList.length === 0 && (
        <div className="rounded-lg border border-dashed border-border bg-card px-5 py-12 text-center">
          <h3 className="text-lg font-bold text-foreground">
            No budgets for {monthName}
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            You have not created any budgets for this month. Create a new
            budget to start tracking your spending.
          </p>
        </div>
      )}
    </div>
  );
}

export default BudgetList;