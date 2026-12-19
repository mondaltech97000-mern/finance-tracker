"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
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
import AnimatedNumber from "../_components/AnimatedNumber";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const rise = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

const formatCount = (value) => String(Math.round(value));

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
    (highest, expense) => Math.max(highest, Number(expense.amount || 0)),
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

  const maxChartAmount = Math.max(...chartData.map((item) => item.amount), 1);

  // Month options
  const monthOptions = useMemo(() => {
    const months = new Set();

    expensesList.forEach((expense) => {
      const date = new Date(expense.createdAt);

      if (!isNaN(date.getTime())) {
        months.add(
          `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
        );
      }
    });

    return Array.from(months).sort().reverse();
  }, [expensesList]);

  const getMonthLabel = (value) => {
    const [year, month] = value.split("-");

    return new Date(Number(year), Number(month) - 1).toLocaleDateString(
      "en-IN",
      {
        month: "long",
        year: "numeric",
      }
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen space-y-7 overflow-hidden bg-background p-4 sm:p-6 lg:p-8">
        {/* Soft background glows */}
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-brand/10 blur-[100px]" />
        <div className="pointer-events-none absolute left-1/4 top-1/2 h-72 w-72 rounded-full bg-teal-400/5 blur-[110px]" />

        {/* PAGE HEADER */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-brand-dark dark:text-brand">
              <Receipt size={17} />
              Expense Management
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              My Expenses
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Track, analyze, and manage all your expenses in one place.
            </p>
          </div>

          {/* MONTH SELECTOR */}
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 shadow-sm transition-colors hover:border-brand/40">
            <CalendarDays size={18} className="text-brand" />

            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="max-w-[190px] cursor-pointer bg-transparent text-sm font-semibold text-foreground outline-none"
            >
              <option value="all" className="bg-card text-foreground">
                All Time
              </option>

              {monthOptions.map((month) => (
                <option
                  key={month}
                  value={month}
                  className="bg-card text-foreground"
                >
                  {getMonthLabel(month)}
                </option>
              ))}
            </select>
          </div>
        </motion.div>

        {/* LOADING */}
        {loading ? (
          <div className="relative flex min-h-[300px] items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="animate-spin text-brand" size={35} />

              <p className="text-sm font-medium text-muted-foreground">
                Loading your expenses...
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* SUMMARY CARDS */}
            <motion.div
              variants={stagger}
              initial="hidden"
              animate="show"
              className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
              <SummaryCard
                title="Total Expenses"
                value={totalExpenses}
                format={formatAmount}
                description="Total amount spent"
                icon={<Wallet size={21} />}
                iconColor="bg-navy/5 text-navy dark:bg-white/10 dark:text-white"
              />

              <SummaryCard
                title="Transactions"
                value={transactionCount}
                format={formatCount}
                description="Total expense records"
                icon={<Receipt size={21} />}
                iconColor="bg-sky-500/10 text-sky-600 dark:text-sky-400"
              />

              <SummaryCard
                title="Highest Expense"
                value={highestExpense}
                format={formatAmount}
                description="Your largest transaction"
                icon={<TrendingUp size={21} />}
                iconColor="bg-expense/10 text-expense"
              />

              <SummaryCard
                title="Average Expense"
                value={averageExpense}
                format={formatAmount}
                description="Average per transaction"
                icon={<ArrowDownRight size={21} />}
                iconColor="bg-brand/10 text-brand-dark dark:text-brand"
              />
            </motion.div>

            {/* CHART */}
            <motion.div
              variants={rise}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              className="relative rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-bold text-foreground">
                    Spending Overview
                  </h2>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Analyze your spending activity.
                  </p>
                </div>

                {/* Daily / Weekly toggle with sliding pill */}
                <div className="flex w-fit rounded-xl bg-muted p-1">
                  {["daily", "weekly"].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setChartType(type)}
                      className={`relative rounded-lg px-4 py-2 text-sm font-semibold capitalize transition-colors duration-300 ${
                        chartType === type
                          ? "text-navy dark:text-white"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {chartType === type && (
                        <motion.span
                          layoutId="chart-toggle"
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-lg bg-card shadow-sm"
                        />
                      )}
                      <span className="relative">{type}</span>
                    </button>
                  ))}
                </div>
              </div>

              {chartData.length > 0 ? (
                <div className="mt-8 overflow-x-auto pb-3">
                  <div
                    className="flex h-64 min-w-full items-end gap-4 border-b border-border px-2"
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
                          key={`${chartType}-${item.label}-${index}`}
                          className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                        >
                          <span className="text-[11px] font-semibold text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
                            {formatAmount(item.amount)}
                          </span>

                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height }}
                            transition={{
                              duration: 0.8,
                              delay: Math.min(index, 15) * 0.03,
                              ease: "easeOut",
                            }}
                            className="w-full max-w-12 rounded-t-lg bg-linear-to-t from-red-500 to-rose-400 transition-all duration-300 group-hover:brightness-110"
                            title={formatAmount(item.amount)}
                          />

                          <span className="whitespace-nowrap text-[11px] font-medium text-muted-foreground">
                            {item.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex h-64 flex-col items-center justify-center text-center">
                  <BarChart3 size={38} className="text-muted-foreground/50" />

                  <p className="mt-3 font-semibold text-foreground">
                    No spending data available
                  </p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Expenses will appear here when you add them.
                  </p>
                </div>
              )}
            </motion.div>

            {/* EXPENSE HISTORY */}
            <motion.div
              variants={rise}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              className="relative space-y-4"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    Expense History
                  </h2>

                  <p className="mt-1 text-sm text-muted-foreground">
                    View and manage your transactions.
                  </p>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />

                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search expenses or budgets..."
                    className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground outline-none transition-all duration-300 placeholder:text-muted-foreground focus:border-brand focus:ring-4 focus:ring-brand/20"
                  />
                </div>
              </div>

              <ExpenseListTable
                expensesList={searchedExpenses}
                refreshData={refreshData}
              />
            </motion.div>
          </>
        )}
      </div>
    </MotionConfig>
  );
}

// SUMMARY CARD COMPONENT
function SummaryCard({ title, value, format, description, icon, iconColor }) {
  return (
    <motion.div
      variants={rise}
      whileHover={{ y: -5 }}
      className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-emerald-500/10"
    >
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>

          <h3 className="mt-3 break-words text-2xl font-bold tracking-tight text-foreground">
            <AnimatedNumber value={value} format={format} />
          </h3>

          <p className="mt-2 text-xs text-muted-foreground">{description}</p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconColor} transition-transform duration-300 group-hover:scale-110`}
        >
          {icon}
        </div>
      </div>
    </motion.div>
  );
}

export default Expenses;