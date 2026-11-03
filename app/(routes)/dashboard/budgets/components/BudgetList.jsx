
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";

import { useUser } from "@clerk/nextjs";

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
} from "lucide-react";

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

const formatAmount = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

const getPreviousMonth = (month, year) => {
  if (month === 1) {
    return { month: 12, year: year - 1 };
  }

  return { month: month - 1, year };
};

function BudgetList() {
  const currentDate = useMemo(() => getIndiaDate(), []);

  const [selectedMonth, setSelectedMonth] = useState(
    currentDate.month
  );

  const [selectedYear, setSelectedYear] = useState(
    currentDate.year
  );

  const [budgetList, setBudList] = useState([]);
  const [previousBudgets, setPreviousBudgets] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { user, isLoaded } = useUser();

  const email = user?.primaryEmailAddress?.emailAddress;

  const monthName = useMemo(
    () =>
      new Date(selectedYear, selectedMonth - 1).toLocaleString(
        "en-IN",
        { month: "long" }
      ),
    [selectedMonth, selectedYear]
  );

  const previousDate = useMemo(
    () => getPreviousMonth(selectedMonth, selectedYear),
    [selectedMonth, selectedYear]
  );

  // Fetch selected month and previous month
  const getBudgetList = useCallback(async () => {
    if (!email) {
      setBudList([]);
      setPreviousBudgets([]);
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

      const [currentResponse, previousResponse] =
        await Promise.all([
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

      setBudList(
        Array.isArray(currentData) ? currentData : []
      );

      setPreviousBudgets(
        Array.isArray(previousData) ? previousData : []
      );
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

  // Month navigation
  const changeMonth = (direction) => {
    const nextDate = new Date(
      selectedYear,
      selectedMonth - 1 + direction,
      1
    );

    const nextMonth = nextDate.getMonth() + 1;
    const nextYear = nextDate.getFullYear();

    const selectedDate = new Date(
      selectedYear,
      selectedMonth - 1,
      1
    );

    const nextSelectedDate = new Date(
      nextYear,
      nextMonth - 1,
      1
    );

    // Don't allow future months
    if (nextSelectedDate > new Date(currentDate.year, currentDate.month - 1, 1)) {
      return;
    }

    setSelectedMonth(nextMonth);
    setSelectedYear(nextYear);
  };

  const years = Array.from(
    { length: 6 },
    (_, index) => currentDate.year - index
  );

  return (
    <div className="mt-8 space-y-8">

      {/* Monthly Header */}
      <div className="
        flex flex-col gap-5
        rounded-2xl border border-slate-200
        bg-gradient-to-br from-white via-indigo-50/40 to-white
        p-5 shadow-sm
        md:flex-row md:items-center md:justify-between
        md:p-7
      ">
        <div>
          <div className="
            mb-2 flex w-fit items-center gap-2
            rounded-full bg-indigo-100 px-3 py-1
            text-xs font-semibold text-indigo-700
          ">
            <CalendarDays size={14} />
            MONTHLY BUDGET PLANNER
          </div>

          <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">
            Manage Your Budgets
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Track and manage your monthly spending in one place.
          </p>
        </div>

        {selectedMonth === currentDate.month &&
selectedYear === currentDate.year ? (
  <CreateBudget refreshData={getBudgetList} />
) : (
  <p className="text-sm text-slate-500">
    Select the current month to create a new budget.
  </p>
)}
      </div>

      {/* Month Selector */}
      <div className="
        flex flex-col gap-4 rounded-2xl
        border border-slate-200 bg-white p-4
        shadow-sm sm:flex-row sm:items-center
        sm:justify-between
      ">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Selected Period
          </p>

          <h3 className="mt-1 text-xl font-bold text-slate-800">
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
              hover:border-indigo-300 hover:bg-indigo-50
              hover:text-indigo-700
            "
            aria-label="Previous month"
          >
            <ArrowLeft size={18} />
          </button>

          <select
            value={selectedMonth}
            onChange={(e) =>
              setSelectedMonth(Number(e.target.value))
            }
            className="
              h-10 rounded-xl border border-slate-200
              bg-white px-3 text-sm font-medium
              text-slate-700 outline-none
              transition-all focus:border-indigo-500
              focus:ring-2 focus:ring-indigo-100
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
                  {new Date(2000, index).toLocaleString(
                    "en-IN",
                    { month: "long" }
                  )}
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
              bg-white px-3 text-sm font-medium
              text-slate-700 outline-none
              transition-all focus:border-indigo-500
              focus:ring-2 focus:ring-indigo-100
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
              hover:border-indigo-300 hover:bg-indigo-50
              hover:text-indigo-700
              disabled:cursor-not-allowed disabled:opacity-30
            "
            aria-label="Next month"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* Monthly Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        {/* Total Budget */}
        <div className="
          group rounded-2xl border border-slate-200
          bg-white p-5 shadow-sm
          transition-all duration-300
          hover:-translate-y-1 hover:shadow-lg
        ">
          <div className="flex items-center justify-between">
            <div className="
              flex h-11 w-11 items-center justify-center
              rounded-xl bg-indigo-50 text-indigo-600
            ">
              <Wallet size={22} />
            </div>

            <span className="text-xs font-medium text-slate-400">
              {monthName}
            </span>
          </div>

          <p className="mt-5 text-sm font-medium text-slate-500">
            Total Budget
          </p>

          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            ₹{formatAmount(totalBudget)}
          </h3>

          <p className="mt-2 text-xs text-slate-400">
            Across {budgetList.length} budgets
          </p>
        </div>

        {/* Total Spent */}
        <div className="
          group rounded-2xl border border-slate-200
          bg-white p-5 shadow-sm
          transition-all duration-300
          hover:-translate-y-1 hover:shadow-lg
        ">
          <div className="flex items-center justify-between">
            <div className="
              flex h-11 w-11 items-center justify-center
              rounded-xl bg-amber-50 text-amber-600
            ">
              <TrendingUp size={22} />
            </div>

            <span className="text-xs font-medium text-slate-400">
              Spending
            </span>
          </div>

          <p className="mt-5 text-sm font-medium text-slate-500">
            Total Spent
          </p>

          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            ₹{formatAmount(totalSpent)}
          </h3>

          <p className="mt-2 text-xs text-slate-400">
            {totalBudget > 0
              ? `${((totalSpent / totalBudget) * 100).toFixed(1)}% of your budget`
              : "No budget available"}
          </p>
        </div>

        {/* Remaining */}
        <div className="
          group rounded-2xl border border-slate-200
          bg-white p-5 shadow-sm
          transition-all duration-300
          hover:-translate-y-1 hover:shadow-lg
        ">
          <div className="flex items-center justify-between">
            <div className={`
              flex h-11 w-11 items-center justify-center
              rounded-xl
              ${remaining < 0
                ? "bg-red-50 text-red-600"
                : "bg-emerald-50 text-emerald-600"
              }
            `}>
              <PiggyBank size={22} />
            </div>

            <span className="text-xs font-medium text-slate-400">
              Available
            </span>
          </div>

          <p className="mt-5 text-sm font-medium text-slate-500">
            Remaining Balance
          </p>

          <h3 className={`
            mt-1 text-2xl font-bold
            ${remaining < 0 ? "text-red-600" : "text-emerald-600"}
          `}>
            ₹{formatAmount(remaining)}
          </h3>

          <p className="mt-2 text-xs text-slate-400">
            {remaining < 0
              ? "You exceeded your total budget"
              : "Available for this month"}
          </p>
        </div>
      </div>

      {/* Monthly Comparison */}
      <div className="
        relative overflow-hidden rounded-2xl
        border border-indigo-100
        bg-gradient-to-r from-indigo-50 to-white
        p-5 shadow-sm md:p-6
      ">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <ChartNoAxesCombined
                size={20}
                className="text-indigo-600"
              />

              <h3 className="font-bold text-slate-800">
                Monthly Spending Comparison
              </h3>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Compared with{" "}
              {new Date(
                previousDate.year,
                previousDate.month - 1
              ).toLocaleString("en-IN", { month: "long" })}{" "}
              {previousDate.year}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="
              flex h-11 w-11 items-center justify-center
              rounded-xl bg-white text-indigo-600 shadow-sm
            ">
              {spendingDifference > 0
                ? <TrendingUp size={21} />
                : <TrendingDown size={21} />
              }
            </div>

            <div>
              {spendingChange === null ? (
                <p className="text-sm font-semibold text-slate-600">
                  No previous spending data
                </p>
              ) : (
                <>
                  <p className={`
                    text-xl font-bold
                    ${spendingDifference > 0
                      ? "text-red-600"
                      : spendingDifference < 0
                        ? "text-emerald-600"
                        : "text-slate-700"
                    }
                  `}>
                    {spendingDifference > 0 ? "+" : ""}
                    {spendingChange.toFixed(1)}%
                  </p>

                  <p className="text-xs text-slate-500">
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

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-indigo-100 pt-4">
          <div>
            <p className="text-xs text-slate-500">
              Previous month spent
            </p>

            <p className="mt-1 font-bold text-slate-800">
              ₹{formatAmount(previousSpent)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Current month spent
            </p>

            <p className="mt-1 font-bold text-indigo-700">
              ₹{formatAmount(totalSpent)}
            </p>
          </div>
        </div>
      </div>

      {/* Budget List Heading */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <History size={20} className="text-indigo-600" />

            <h2 className="text-xl font-bold text-slate-800">
              {monthName} Budgets
            </h2>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Your budgets and spending for {monthName} {selectedYear}.
          </p>
        </div>

        <span className="
          w-fit rounded-full bg-indigo-50
          px-3 py-1.5 text-xs font-semibold
          text-indigo-700
        ">
          {budgetList.length} Budgets
        </span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-[220px] animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="h-10 w-10 rounded-xl bg-slate-200" />
              <div className="mt-5 h-5 w-32 rounded bg-slate-200" />
              <div className="mt-5 h-3 w-full rounded bg-slate-200" />
              <div className="mt-6 h-4 w-full rounded bg-slate-200" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="
          rounded-2xl border border-red-100
          bg-red-50 p-5 text-center
        ">
          <p className="text-sm text-red-600">
            {error}
          </p>

          <button
            type="button"
            onClick={getBudgetList}
            className="mt-3 font-semibold text-red-700 underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Budget Cards */}
      {!loading && !error && budgetList.length > 0 && (
        <div className="
          grid grid-cols-1 gap-5
          md:grid-cols-2 lg:grid-cols-3
        ">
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
        <div className="
          flex flex-col items-center justify-center
          rounded-2xl border border-dashed
          border-slate-300 bg-white px-5 py-14
          text-center shadow-sm
        ">
          <div className="
            flex h-16 w-16 items-center justify-center
            rounded-2xl bg-indigo-50 text-indigo-600
          ">
            <Wallet size={30} />
          </div>

          <h3 className="mt-5 text-lg font-bold text-slate-800">
            No budgets for {monthName}
          </h3>

          <p className="mt-2 max-w-sm text-sm text-slate-500">
            You haven't created any budgets for this month.
            Create a new budget to start tracking your spending.
          </p>
        </div>
      )}

    

    </div>
  );
}

export default BudgetList;
