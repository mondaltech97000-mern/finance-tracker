
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";

import { getMonthlyIncome } from "../../income/actions";
import { getCurrencySettings } from "../../settings/actions";

import CreateBudget from "./CreateBudget";
import BudgetItem from "./BudgetItem";

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  CalendarDays,
  ArrowLeft,
  ArrowRight,
  History,
  ChartNoAxesCombined,
  CircleDollarSign,
  WalletCards,
} from "lucide-react";

// Get current month and year using India timezone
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

// Format amounts using the user's selected currency
const formatCurrency = (amount, currency = "INR") => {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  } catch (error) {
    console.error("Currency formatting error:", error);

    return new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  }
};

// Get previous month
const getPreviousMonth = (month, year) => {
  if (month === 1) {
    return { month: 12, year: year - 1 };
  }

  return { month: month - 1, year };
};

function BudgetList() {
  const currentDate = useMemo(() => getIndiaDate(), []);

  // Currency settings
  const [currency, setCurrency] = useState("INR");

  // Selected month and year
  const [selectedMonth, setSelectedMonth] = useState(currentDate.month);
  const [selectedYear, setSelectedYear] = useState(currentDate.year);

  // Budget data
  const [budgetList, setBudList] = useState([]);
  const [previousBudgets, setPreviousBudgets] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Monthly income
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [incomeError, setIncomeError] = useState("");

  const { user, isLoaded } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  // Month name
  const monthName = useMemo(
    () =>
      new Date(selectedYear, selectedMonth - 1).toLocaleString("en-IN", {
        month: "long",
      }),
    [selectedMonth, selectedYear]
  );

  // Previous month
  const previousDate = useMemo(
    () => getPreviousMonth(selectedMonth, selectedYear),
    [selectedMonth, selectedYear]
  );

  // Load saved currency preference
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

  // Fetch selected month and previous month budgets
  const getBudgetList = useCallback(async () => {
    if (!email) {
      setBudList([]);
      setPreviousBudgets([]);
      setMonthlyIncome(0);
      setIncomeError("");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const currentUrl =
        `/api/budgets?email=${encodeURIComponent(email)}` +
        `&month=${selectedMonth}&year=${selectedYear}`;

      const previousUrl =
        `/api/budgets?email=${encodeURIComponent(email)}` +
        `&month=${previousDate.month}&year=${previousDate.year}`;

      const [currentResponse, previousResponse] = await Promise.all([
        fetch(currentUrl, { cache: "no-store" }),
        fetch(previousUrl, { cache: "no-store" }),
      ]);

      if (!currentResponse.ok) {
        throw new Error("Unable to load budgets");
      }

      const currentData = await currentResponse.json();

      const previousData = previousResponse.ok
        ? await previousResponse.json()
        : [];

      setBudList(Array.isArray(currentData) ? currentData : []);

      setPreviousBudgets(
        Array.isArray(previousData) ? previousData : []
      );

      // Load income for selected month and year
      try {
        const incomeResult = await getMonthlyIncome(
          selectedMonth,
          selectedYear
        );

        if (incomeResult?.success) {
          setMonthlyIncome(Number(incomeResult.totalIncome) || 0);
          setIncomeError("");
        } else {
          setMonthlyIncome(0);
          setIncomeError(
            incomeResult?.message || "Unable to load monthly income."
          );
        }
      } catch (incomeFetchError) {
        console.error("Monthly Income Error:", incomeFetchError);
        setMonthlyIncome(0);
        setIncomeError(
          "Unable to load monthly income. Please try again."
        );
      }
    } catch (error) {
      console.error("Budget List Error:", error);
      setError("Unable to load your budgets. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [email, selectedMonth, selectedYear, previousDate]);

  useEffect(() => {
    if (!isLoaded) return;

    getBudgetList();
  }, [isLoaded, getBudgetList]);

  // Monthly calculations
  const totalBudget = budgetList.reduce(
    (sum, budget) => sum + Number(budget.amount || 0),
    0
  );

  const totalSpent = budgetList.reduce(
    (sum, budget) => sum + Number(budget.totalSpend || 0),
    0
  );

  const remaining = totalBudget - totalSpent;

  const previousSpent = previousBudgets.reduce(
    (sum, budget) => sum + Number(budget.totalSpend || 0),
    0
  );

  const spendingDifference = totalSpent - previousSpent;

  const spendingChange =
    previousSpent > 0
      ? (Math.abs(spendingDifference) / previousSpent) * 100
      : null;

  // Monthly income allocation calculations
  const incomeAllocation =
    monthlyIncome > 0 ? (totalBudget / monthlyIncome) * 100 : 0;

  const incomeAllocationWidth = Math.min(
    Math.max(incomeAllocation, 0),
    100
  );

  const remainingIncome = monthlyIncome - totalBudget;

  const isOverAllocated = monthlyIncome > 0 && remainingIncome < 0;

  // Month navigation
  const changeMonth = (direction) => {
    const nextDate = new Date(
      selectedYear,
      selectedMonth - 1 + direction,
      1
    );

    const nextMonth = nextDate.getMonth() + 1;
    const nextYear = nextDate.getFullYear();

    const nextSelectedDate = new Date(nextYear, nextMonth - 1, 1);

    if (
      nextSelectedDate >
      new Date(currentDate.year, currentDate.month - 1, 1)
    ) {
      return;
    }

    setSelectedMonth(nextMonth);
    setSelectedYear(nextYear);
  };

  // Last six years
  const years = Array.from(
    { length: 6 },
    (_, index) => currentDate.year - index
  );

  // Styling
  const cardClass =
    "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-gray-800 dark:bg-gray-900";

  const smallCardClass =
    "rounded-2xl border bg-white p-4 shadow-sm dark:bg-gray-900";

  const mutedText = "text-slate-500 dark:text-gray-400";
  const headingText = "text-slate-900 dark:text-gray-100";

  return (
    <div className="mt-8 space-y-8">

      {/* Monthly Header */}
      <div
        className="
          flex flex-col gap-5 rounded-2xl
          border border-slate-200
          bg-gradient-to-br from-white via-indigo-50/40 to-white
          p-5 shadow-sm
          md:flex-row md:items-center md:justify-between md:p-7
          dark:border-gray-800
          dark:from-gray-900 dark:via-indigo-950/30 dark:to-gray-950
        "
      >
        <div>
          <div
            className="
              mb-2 flex w-fit items-center gap-2
              rounded-full bg-indigo-100 px-3 py-1
              text-xs font-semibold text-indigo-700
              dark:bg-indigo-500/15 dark:text-indigo-300
            "
          >
            <CalendarDays size={14} />
            MONTHLY BUDGET PLANNER
          </div>

          <h2 className={`text-2xl font-bold md:text-3xl ${headingText}`}>
            Manage Your Budgets
          </h2>

          <p className={`mt-2 text-sm ${mutedText}`}>
            Track and manage your monthly spending in one place.
          </p>
        </div>

        {selectedMonth === currentDate.month &&
        selectedYear === currentDate.year ? (
          <CreateBudget refreshData={getBudgetList} />
        ) : (
          <p className={`text-sm ${mutedText}`}>
            Select the current month to create a new budget.
          </p>
        )}
      </div>

      {/* Month Selector */}
      <div
        className="
          flex flex-col gap-4 rounded-2xl
          border border-slate-200 bg-white p-4 shadow-sm
          sm:flex-row sm:items-center sm:justify-between
          dark:border-gray-800 dark:bg-gray-900
        "
      >
        <div>
          <p
            className="
              text-xs font-medium uppercase tracking-wider
              text-slate-400 dark:text-gray-500
            "
          >
            Selected Period
          </p>

          <h3 className={`mt-1 text-xl font-bold ${headingText}`}>
            {monthName} {selectedYear}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            className="
              flex h-10 w-10 items-center justify-center
              rounded-xl border border-slate-200
              text-slate-600 transition-all duration-200
              hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700
              dark:border-gray-700 dark:text-gray-300
              dark:hover:border-indigo-500 dark:hover:bg-indigo-500/15
              dark:hover:text-indigo-300
            "
            aria-label="Previous month"
          >
            <ArrowLeft size={18} />
          </button>

          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="
              h-10 rounded-xl border border-slate-200
              bg-white px-3 text-sm font-medium text-slate-700
              outline-none transition-all focus:border-indigo-500
              focus:ring-2 focus:ring-indigo-100
              dark:border-gray-700 dark:bg-gray-800
              dark:text-gray-200 dark:focus:ring-indigo-500/20
            "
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
            className="
              h-10 rounded-xl border border-slate-200
              bg-white px-3 text-sm font-medium text-slate-700
              outline-none transition-all focus:border-indigo-500
              focus:ring-2 focus:ring-indigo-100
              dark:border-gray-700 dark:bg-gray-800
              dark:text-gray-200 dark:focus:ring-indigo-500/20
            "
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
            disabled={
              selectedYear === currentDate.year &&
              selectedMonth === currentDate.month
            }
            className="
              flex h-10 w-10 items-center justify-center
              rounded-xl border border-slate-200
              text-slate-600 transition-all duration-200
              hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700
              disabled:cursor-not-allowed disabled:opacity-30
              dark:border-gray-700 dark:text-gray-300
              dark:hover:border-indigo-500 dark:hover:bg-indigo-500/15
              dark:hover:text-indigo-300
            "
            aria-label="Next month"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* Monthly Financial Overview */}
      <section
        className="
          overflow-hidden rounded-2xl border border-emerald-100
          bg-gradient-to-br from-white via-emerald-50/40 to-indigo-50/30
          p-5 shadow-sm md:p-7
          dark:border-emerald-900/50
          dark:from-gray-900 dark:via-emerald-950/20 dark:to-indigo-950/20
        "
      >
        <div
          className="
            mb-6 flex flex-col gap-2
            sm:flex-row sm:items-center sm:justify-between
          "
        >
          <div>
            <div
              className="
                mb-2 flex w-fit items-center gap-2
                rounded-full bg-emerald-100 px-3 py-1
                text-xs font-semibold text-emerald-700
                dark:bg-emerald-500/15 dark:text-emerald-300
              "
            >
              <CircleDollarSign size={14} />
              MONTHLY INCOME & BUDGET
            </div>

            <h2 className={`text-xl font-bold md:text-2xl ${headingText}`}>
              Monthly Financial Overview
            </h2>

            <p className={`mt-1 text-sm ${mutedText}`}>
              See how your income is planned across {monthName} {selectedYear}.
            </p>
          </div>

          <Link
            href="/dashboard/income"
            className="
              inline-flex w-fit items-center justify-center
              rounded-xl border border-emerald-200 bg-white
              px-4 py-2.5 text-sm font-semibold text-emerald-700
              shadow-sm transition-all duration-200
              hover:-translate-y-0.5 hover:border-emerald-300
              hover:bg-emerald-50 hover:shadow-md
              dark:border-emerald-800 dark:bg-gray-900
              dark:text-emerald-300 dark:hover:bg-emerald-950/40
            "
          >
            Manage Income
            <ArrowRight size={16} className="ml-2" />
          </Link>
        </div>

        {incomeError ? (
          <div
            className="
              rounded-xl border border-red-100 bg-red-50
              p-4 text-sm text-red-700
              dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300
            "
          >
            {incomeError}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

              {/* Total Income */}
              <div
                className="
                  rounded-2xl border border-emerald-100 bg-white
                  p-5 shadow-sm transition-all duration-300
                  hover:-translate-y-1 hover:shadow-md
                  dark:border-emerald-900/50 dark:bg-gray-900
                "
              >
                <div className="flex items-center justify-between">
                  <div
                    className="
                      flex h-11 w-11 items-center justify-center
                      rounded-xl bg-emerald-50 text-emerald-600
                      dark:bg-emerald-500/15 dark:text-emerald-400
                    "
                  >
                    <CircleDollarSign size={23} />
                  </div>

                  <span
                    className="
                      rounded-full bg-emerald-50 px-3 py-1
                      text-xs font-semibold text-emerald-700
                      dark:bg-emerald-500/15 dark:text-emerald-300
                    "
                  >
                    {monthName}
                  </span>
                </div>

                <p className={`mt-5 text-sm font-medium ${mutedText}`}>
                  Total Income
                </p>

                <h3 className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                  {formatCurrency(monthlyIncome, currency)}
                </h3>

                <p className="mt-2 text-xs text-slate-400 dark:text-gray-500">
                  Income received during this month
                </p>
              </div>

              {/* Budget Planned and Total Spent */}
              <div className="grid grid-cols-2 gap-3 lg:col-span-2">

                {/* Budget Planned */}
                <div
                  className={`${smallCardClass} border-indigo-100 dark:border-indigo-900/50`}
                >
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                    <WalletCards size={18} />

                    <p className={`text-xs font-semibold uppercase tracking-wide ${mutedText}`}>
                      Budget Planned
                    </p>
                  </div>

                  <p className={`mt-3 text-xl font-bold ${headingText}`}>
                    {formatCurrency(totalBudget, currency)}
                  </p>
                </div>

                {/* Total Spent */}
                <div
                  className={`${smallCardClass} border-amber-100 dark:border-amber-900/50`}
                >
                  <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                    <TrendingUp size={18} />

                    <p className={`text-xs font-semibold uppercase tracking-wide ${mutedText}`}>
                      Total Spent
                    </p>
                  </div>

                  <p className={`mt-3 text-xl font-bold ${headingText}`}>
                    {formatCurrency(totalSpent, currency)}
                  </p>
                </div>

                {/* Remaining Income */}
                <div
                  className={`col-span-2 rounded-2xl border p-4 shadow-sm ${
                    monthlyIncome === 0
                      ? "border-slate-200 bg-white dark:border-gray-700 dark:bg-gray-900"
                      : isOverAllocated
                        ? "border-red-100 bg-red-50/70 dark:border-red-900/50 dark:bg-red-950/30"
                        : "border-emerald-100 bg-white dark:border-emerald-900/50 dark:bg-gray-900"
                  }`}
                >
                  <div
                    className="
                      flex flex-col gap-2
                      sm:flex-row sm:items-center sm:justify-between
                    "
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-600 dark:text-gray-300">
                        {monthlyIncome === 0
                          ? "Remaining Income"
                          : isOverAllocated
                            ? "Budget Allocation Shortfall"
                            : "Remaining Income"}
                      </p>

                      <p
                        className={`mt-1 text-2xl font-bold ${
                          monthlyIncome === 0
                            ? "text-slate-400 dark:text-gray-500"
                            : isOverAllocated
                              ? "text-red-600 dark:text-red-400"
                              : "text-emerald-700 dark:text-emerald-400"
                        }`}
                      >
                        {formatCurrency(
                          Math.abs(remainingIncome),
                          currency
                        )}
                      </p>
                    </div>

                    <p className={`max-w-xs text-xs sm:text-right ${mutedText}`}>
                      {monthlyIncome === 0
                        ? "Add income to calculate how much remains unallocated."
                        : isOverAllocated
                          ? "Your planned budgets are higher than your monthly income."
                          : "Income left after setting aside your planned budgets."}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Income Allocation */}
            <div
              className="
                mt-5 rounded-2xl border border-slate-200
                bg-white p-5 shadow-sm
                dark:border-gray-800 dark:bg-gray-900
              "
            >
              <div
                className="
                  mb-3 flex flex-col gap-1
                  sm:flex-row sm:items-center sm:justify-between
                "
              >
                <div>
                  <h3 className="font-semibold text-slate-800 dark:text-gray-100">
                    Income Allocation
                  </h3>

                  <p className={`mt-1 text-xs ${mutedText}`}>
                    Percentage of monthly income assigned to budgets
                  </p>
                </div>

                <p
                  className={`text-lg font-bold ${
                    isOverAllocated
                      ? "text-red-600 dark:text-red-400"
                      : "text-indigo-700 dark:text-indigo-400"
                  }`}
                >
                  {monthlyIncome > 0
                    ? `${incomeAllocation.toFixed(2)}%`
                    : "0.00%"}
                </p>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-gray-800">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    isOverAllocated
                      ? "bg-gradient-to-r from-red-500 to-rose-600"
                      : "bg-gradient-to-r from-indigo-500 to-violet-600"
                  }`}
                  style={{ width: `${incomeAllocationWidth}%` }}
                />
              </div>

              <div
                className={`mt-3 flex flex-wrap items-center justify-between gap-2 text-xs ${mutedText}`}
              >
                <span>
                  Allocated: {formatCurrency(totalBudget, currency)}
                </span>

                <span>
                  {monthlyIncome > 0
                    ? `Unallocated: ${
                        isOverAllocated
                          ? formatCurrency(0, currency)
                          : formatCurrency(remainingIncome, currency)
                      }`
                    : "No income added for this month"}
                </span>
              </div>

              {monthlyIncome === 0 && (
                <p className={`mt-3 text-sm ${mutedText}`}>
                  No income recorded for {monthName} {selectedYear}.{" "}
                  <Link
                    href="/dashboard/income"
                    className="font-semibold text-indigo-600 underline underline-offset-2 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    Add income
                  </Link>{" "}
                  to view your allocation.
                </p>
              )}

              {isOverAllocated && (
                <p className="mt-3 text-sm font-medium text-red-600 dark:text-red-400">
                  Your budgets exceed your income by{" "}
                  {formatCurrency(Math.abs(remainingIncome), currency)}.
                </p>
              )}
            </div>
          </>
        )}
      </section>

      {/* Monthly Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        {/* Total Budget */}
        <div className={`group ${cardClass}`}>
          <div className="flex items-center justify-between">
            <div
              className="
                flex h-11 w-11 items-center justify-center
                rounded-xl bg-indigo-50 text-indigo-600
                dark:bg-indigo-500/15 dark:text-indigo-400
              "
            >
              <Wallet size={22} />
            </div>

            <span className="text-xs font-medium text-slate-400 dark:text-gray-500">
              {monthName}
            </span>
          </div>

          <p className={`mt-5 text-sm font-medium ${mutedText}`}>
            Total Budget
          </p>

          <h3 className={`mt-1 text-2xl font-bold ${headingText}`}>
            {formatCurrency(totalBudget, currency)}
          </h3>

          <p className="mt-2 text-xs text-slate-400 dark:text-gray-500">
            Across {budgetList.length} budgets
          </p>
        </div>

        {/* Total Spent */}
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <div
              className="
                flex h-11 w-11 items-center justify-center
                rounded-xl bg-amber-50 text-amber-600
                dark:bg-amber-500/15 dark:text-amber-400
              "
            >
              <TrendingUp size={22} />
            </div>

            <span className="text-xs font-medium text-slate-400 dark:text-gray-500">
              Spending
            </span>
          </div>

          <p className={`mt-5 text-sm font-medium ${mutedText}`}>
            Total Spent
          </p>

          <h3 className={`mt-1 text-2xl font-bold ${headingText}`}>
            {formatCurrency(totalSpent, currency)}
          </h3>

          <p className="mt-2 text-xs text-slate-400 dark:text-gray-500">
            {totalBudget > 0
              ? `${((totalSpent / totalBudget) * 100).toFixed(1)}% of your budget`
              : "No budget available"}
          </p>
        </div>

        {/* Remaining */}
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <div
              className={`
                flex h-11 w-11 items-center justify-center
                rounded-xl
                ${
                  remaining < 0
                    ? "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400"
                    : "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
                }
              `}
            >
              <PiggyBank size={22} />
            </div>

            <span className="text-xs font-medium text-slate-400 dark:text-gray-500">
              Available
            </span>
          </div>

          <p className={`mt-5 text-sm font-medium ${mutedText}`}>
            Remaining Balance
          </p>

          <h3
            className={`
              mt-1 text-2xl font-bold
              ${
                remaining < 0
                  ? "text-red-600 dark:text-red-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }
            `}
          >
            {formatCurrency(remaining, currency)}
          </h3>

          <p className="mt-2 text-xs text-slate-400 dark:text-gray-500">
            {remaining < 0
              ? "You exceeded your total budget"
              : "Available for this month"}
          </p>
        </div>
      </div>

      {/* Monthly Comparison */}
      <div
        className="
          relative overflow-hidden rounded-2xl
          border border-indigo-100
          bg-gradient-to-r from-indigo-50 to-white
          p-5 shadow-sm md:p-6
          dark:border-indigo-900/50
          dark:from-indigo-950/40 dark:to-gray-900
        "
      >
        <div
          className="
            flex flex-col gap-4
            sm:flex-row sm:items-center sm:justify-between
          "
        >
          <div>
            <div className="flex items-center gap-2">
              <ChartNoAxesCombined
                size={20}
                className="text-indigo-600 dark:text-indigo-400"
              />

              <h3 className="font-bold text-slate-800 dark:text-gray-100">
                Monthly Spending Comparison
              </h3>
            </div>

            <p className={`mt-2 text-sm ${mutedText}`}>
              Compared with{" "}
              {new Date(
                previousDate.year,
                previousDate.month - 1
              ).toLocaleString("en-IN", { month: "long" })}{" "}
              {previousDate.year}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="
                flex h-11 w-11 items-center justify-center
                rounded-xl bg-white text-indigo-600 shadow-sm
                dark:bg-gray-800 dark:text-indigo-400
              "
            >
              {spendingDifference > 0
                ? <TrendingUp size={21} />
                : <TrendingDown size={21} />
              }
            </div>

            <div>
              {spendingChange === null ? (
                <p className="text-sm font-semibold text-slate-600 dark:text-gray-300">
                  No previous spending data
                </p>
              ) : (
                <>
                  <p
                    className={`
                      text-xl font-bold
                      ${
                        spendingDifference > 0
                          ? "text-red-600 dark:text-red-400"
                          : spendingDifference < 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-slate-700 dark:text-gray-300"
                      }
                    `}
                  >
                    {spendingDifference > 0 ? "+" : ""}
                    {spendingChange.toFixed(1)}%
                  </p>

                  <p className={`text-xs ${mutedText}`}>
                    {spendingDifference > 0
                      ? "More spending"
                      : spendingDifference < 0
                        ? "Less spending"
                        : "No change"}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        <div
          className="
            mt-5 grid grid-cols-2 gap-4
            border-t border-indigo-100 pt-4
            dark:border-indigo-900/50
          "
        >
          <div>
            <p className={`text-xs ${mutedText}`}>
              Previous month spent
            </p>

            <p className="mt-1 font-bold text-slate-800 dark:text-gray-100">
              {formatCurrency(previousSpent, currency)}
            </p>
          </div>

          <div>
            <p className={`text-xs ${mutedText}`}>
              Current month spent
            </p>

            <p className="mt-1 font-bold text-indigo-700 dark:text-indigo-400">
              {formatCurrency(totalSpent, currency)}
            </p>
          </div>
        </div>
      </div>

      {/* Budget List Heading */}
      <div
        className="
          flex flex-col gap-2
          sm:flex-row sm:items-center sm:justify-between
        "
      >
        <div>
          <div className="flex items-center gap-2">
            <History
              size={20}
              className="text-indigo-600 dark:text-indigo-400"
            />

            <h2 className="text-xl font-bold text-slate-800 dark:text-gray-100">
              {monthName} Budgets
            </h2>
          </div>

          <p className={`mt-1 text-sm ${mutedText}`}>
            Your budgets and spending for {monthName} {selectedYear}.
          </p>
        </div>

        <span
          className="
            w-fit rounded-full bg-indigo-50
            px-3 py-1.5 text-xs font-semibold text-indigo-700
            dark:bg-indigo-500/15 dark:text-indigo-300
          "
        >
          {budgetList.length} Budgets
        </span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="
                h-[220px] animate-pulse rounded-2xl
                border border-slate-200 bg-white p-5
                dark:border-gray-800 dark:bg-gray-900
              "
            >
              <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-gray-700" />
              <div className="mt-5 h-5 w-32 rounded bg-slate-200 dark:bg-gray-700" />
              <div className="mt-5 h-3 w-full rounded bg-slate-200 dark:bg-gray-700" />
              <div className="mt-6 h-4 w-full rounded bg-slate-200 dark:bg-gray-700" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div
          className="
            rounded-2xl border border-red-100
            bg-red-50 p-5 text-center
            dark:border-red-900/50 dark:bg-red-950/30
          "
        >
          <p className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>

          <button
            type="button"
            onClick={getBudgetList}
            className="mt-3 font-semibold text-red-700 underline dark:text-red-400"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Budget Cards */}
      {!loading && !error && budgetList.length > 0 && (
        <div
          className="
            grid grid-cols-1 gap-5
            md:grid-cols-2 lg:grid-cols-3
          "
        >
          {budgetList.map((budget, index) => (
            <div
              key={budget.id}
              className="transition-all duration-300"
              style={{
                animation: `budgetFadeIn 0.45s ease-out ${index * 0.07}s both`,
              }}
            >
              <BudgetItem budget={budget} />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && budgetList.length === 0 && (
        <div
          className="
            flex flex-col items-center justify-center
            rounded-2xl border border-dashed border-slate-300
            bg-white px-5 py-14 text-center shadow-sm
            dark:border-gray-700 dark:bg-gray-900
          "
        >
          <div
            className="
              flex h-16 w-16 items-center justify-center
              rounded-2xl bg-indigo-50 text-indigo-600
              dark:bg-indigo-500/15 dark:text-indigo-400
            "
          >
            <Wallet size={30} />
          </div>

          <h3 className="mt-5 text-lg font-bold text-slate-800 dark:text-gray-100">
            No budgets for {monthName}
          </h3>

          <p className={`mt-2 max-w-sm text-sm ${mutedText}`}>
            You haven't created any budgets for this month.
            Create a new budget to start tracking your spending.
          </p>
        </div>
      )}
    </div>
  );
}

export default BudgetList;
