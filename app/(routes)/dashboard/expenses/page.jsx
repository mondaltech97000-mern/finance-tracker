
"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  Receipt,
  TrendingUp,
  CalendarDays,
  BarChart3,
  Loader2,
  Search,
  ArrowDownRight,
} from "lucide-react";
import { toast } from "sonner";

import { getAllExpenses } from "./[id]/actions";
import ExpenseListTable from "./_components/ExpenseListTable";
import { getCurrencySettings } from "../settings/actions";

function Expenses() {
  const [expensesList, setExpensesList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Currency settings
  const [currency, setCurrency] = useState("INR");

  const [selectedMonth, setSelectedMonth] = useState("all");
  const [chartType, setChartType] = useState("daily");
  const [searchTerm, setSearchTerm] = useState("");

  // Load selected currency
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

  // Currency formatter
  const formatAmount = (amount) => {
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

  // Fetch all expenses
  const refreshData = async () => {
    try {
      const result = await getAllExpenses();
      setExpensesList(result || []);
    } catch (error) {
      console.error("Expenses Fetch Error:", error);
      toast.error("Unable to load expenses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Month filtering
  const filteredExpenses = useMemo(() => {
    return expensesList.filter((expense) => {
      if (selectedMonth === "all") return true;

      const date = new Date(expense.createdAt);

      if (isNaN(date.getTime())) return false;

      const expenseMonth = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      return expenseMonth === selectedMonth;
    });
  }, [expensesList, selectedMonth]);

  // Search filtering
  const searchedExpenses = useMemo(() => {
    return filteredExpenses.filter((expense) => {
      const search = searchTerm.toLowerCase();

      return (
        expense.name?.toLowerCase().includes(search) ||
        expense.budgetName?.toLowerCase().includes(search)
      );
    });
  }, [filteredExpenses, searchTerm]);

  // Summary calculations
  const totalExpenses = filteredExpenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  const transactionCount = filteredExpenses.length;

  const highestExpense = filteredExpenses.reduce(
    (highest, expense) =>
      Math.max(highest, Number(expense.amount || 0)),
    0
  );

  const averageExpense =
    transactionCount > 0 ? totalExpenses / transactionCount : 0;

  // Chart data
  const chartData = useMemo(() => {
    const groups = {};

    filteredExpenses.forEach((expense) => {
      const date = new Date(expense.createdAt);

      if (isNaN(date.getTime())) return;

      let key;
      let label;

      if (chartType === "daily") {
        key = date.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        });

        label = key;
      } else {
        const weekNumber = Math.ceil(date.getDate() / 7);
        key = `Week ${weekNumber}`;
        label = key;
      }

      if (!groups[key]) {
        groups[key] = {
          label,
          amount: 0,
        };
      }

      groups[key].amount += Number(expense.amount || 0);
    });

    return Object.values(groups);
  }, [filteredExpenses, chartType]);

  const maxChartAmount = Math.max(
    ...chartData.map((item) => item.amount),
    1
  );

  // Month options
  const monthOptions = useMemo(() => {
    const months = new Set();

    expensesList.forEach((expense) => {
      const date = new Date(expense.createdAt);

      if (!isNaN(date.getTime())) {
        months.add(
          `${date.getFullYear()}-${String(
            date.getMonth() + 1
          ).padStart(2, "0")}`
        );
      }
    });

    return Array.from(months).sort().reverse();
  }, [expensesList]);

  const getMonthLabel = (value) => {
    const [year, month] = value.split("-");

    return new Date(
      Number(year),
      Number(month) - 1
    ).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen space-y-7 bg-slate-50/50 p-4 transition-colors duration-300 dark:bg-slate-950 sm:p-6 lg:p-8">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
            <Receipt size={17} />
            Expense Management
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Expenses
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Track, analyze, and manage all your expenses in one place.
          </p>
        </div>

        {/* MONTH SELECTOR */}
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm transition-colors dark:border-slate-700 dark:bg-slate-900">
          <CalendarDays
            size={18}
            className="text-indigo-600 dark:text-indigo-400"
          />

          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="max-w-[190px] cursor-pointer bg-transparent text-sm font-semibold text-slate-700 outline-none dark:text-slate-200"
          >
            <option
              value="all"
              className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
            >
              All Time
            </option>

            {monthOptions.map((month) => (
              <option
                key={month}
                value={month}
                className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
              >
                {getMonthLabel(month)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* LOADING */}
      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2
              className="animate-spin text-indigo-600 dark:text-indigo-400"
              size={35}
            />

            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Loading your expenses...
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* SUMMARY CARDS */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              title="Total Expenses"
              value={formatAmount(totalExpenses)}
              description="Total amount spent"
              icon={<Wallet size={21} />}
              iconColor="bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400"
            />

            <SummaryCard
              title="Transactions"
              value={transactionCount}
              description="Total expense records"
              icon={<Receipt size={21} />}
              iconColor="bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
            />

            <SummaryCard
              title="Highest Expense"
              value={formatAmount(highestExpense)}
              description="Your largest transaction"
              icon={<TrendingUp size={21} />}
              iconColor="bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"
            />

            <SummaryCard
              title="Average Expense"
              value={formatAmount(averageExpense)}
              description="Average per transaction"
              icon={<ArrowDownRight size={21} />}
              iconColor="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
            />
          </div>

          {/* CHART */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Spending Overview
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Analyze your spending activity.
                </p>
              </div>

              <div className="flex w-fit rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setChartType("daily")}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                    chartType === "daily"
                      ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-indigo-400"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Daily
                </button>

                <button
                  type="button"
                  onClick={() => setChartType("weekly")}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                    chartType === "weekly"
                      ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-indigo-400"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Weekly
                </button>
              </div>
            </div>

            {chartData.length > 0 ? (
              <div className="mt-8 overflow-x-auto pb-3">
                <div
                  className="flex h-64 min-w-full items-end gap-4 border-b border-slate-100 px-2 dark:border-slate-700"
                  style={{
                    minWidth:
                      chartType === "daily"
                        ? `${Math.max(chartData.length * 55, 500)}px`
                        : "100%",
                  }}
                >
                  {chartData.map((item, index) => {
                    const height = Math.max(
                      (item.amount / maxChartAmount) * 180,
                      5
                    );

                    return (
                      <div
                        key={`${item.label}-${index}`}
                        className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                      >
                        <span className="text-[11px] font-semibold text-slate-500 opacity-0 transition-opacity group-hover:opacity-100 dark:text-slate-300">
                          {formatAmount(item.amount)}
                        </span>

                        <div
                          className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-indigo-600 to-violet-400 transition-all duration-500 group-hover:from-indigo-700 group-hover:to-violet-500"
                          style={{ height: `${height}px` }}
                          title={formatAmount(item.amount)}
                        />

                        <span className="whitespace-nowrap text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex h-64 flex-col items-center justify-center text-center">
                <BarChart3
                  size={38}
                  className="text-slate-300 dark:text-slate-600"
                />

                <p className="mt-3 font-semibold text-slate-600 dark:text-slate-300">
                  No spending data available
                </p>

                <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
                  Expenses will appear here when you add them.
                </p>
              </div>
            )}
          </div>

          {/* EXPENSE HISTORY */}
          <div className="space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Expense History
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  View and manage your transactions.
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search expenses or budgets..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-500 dark:focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <ExpenseListTable
              expensesList={searchedExpenses}
              refreshData={refreshData}
            />
          </div>
        </>
      )}
    </div>
  );
}

// SUMMARY CARD COMPONENT
function SummaryCard({
  title,
  value,
  description,
  icon,
  iconColor,
}) {
  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:shadow-black/20">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <h3 className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </h3>

          <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconColor} transition-transform duration-300 group-hover:scale-110`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

export default Expenses;
