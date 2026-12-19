"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";

import { getMonthlyIncome } from "../../income/actions";
import { getCurrencySettings } from "../../settings/actions";

import CreateBudget from "./CreateBudget";
import BudgetItem from "./BudgetItem";
import AnimatedNumber from "../../_components/AnimatedNumber";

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

      setPreviousBudgets(Array.isArray(previousData) ? previousData : []);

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
        setIncomeError("Unable to load monthly income. Please try again.");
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

  const incomeAllocationWidth = Math.min(Math.max(incomeAllocation, 0), 100);

  const remainingIncome = monthlyIncome - totalBudget;

  const isOverAllocated = monthlyIncome > 0 && remainingIncome < 0;

  // Month navigation
  const changeMonth = (direction) => {
    const nextDate = new Date(selectedYear, selectedMonth - 1 + direction, 1);

    const nextMonth = nextDate.getMonth() + 1;
    const nextYear = nextDate.getFullYear();

    const nextSelectedDate = new Date(nextYear, nextMonth - 1, 1);

    if (
      nextSelectedDate > new Date(currentDate.year, currentDate.month - 1, 1)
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

  // Shared styling
  const cardClass =
    "rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-emerald-500/10";

  const smallCardClass = "rounded-2xl border bg-card p-4 shadow-sm";

  const selectClass =
    "h-10 rounded-xl border border-border bg-background px-3 text-sm font-medium text-foreground outline-none transition-all focus:border-brand focus:ring-2 focus:ring-brand/20";

  const navButtonClass =
    "flex h-10 w-10 items-center justify-center rounded-xl border border-border text-muted-foreground transition-all duration-200 hover:border-brand hover:bg-brand/10 hover:text-brand disabled:cursor-not-allowed disabled:opacity-30";

  const mutedText = "text-muted-foreground";
  const headingText = "text-foreground";

  const formatMoney = (value) => formatCurrency(value, currency);

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-8">
        {/* Monthly Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm md:flex-row md:items-center md:justify-between md:p-7"
        >
          <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-brand/15 blur-3xl" />

          <div className="relative">
            <div className="mb-2 flex w-fit items-center gap-2 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-dark dark:text-brand">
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

          <div className="relative">
            {selectedMonth === currentDate.month &&
            selectedYear === currentDate.year ? (
              <CreateBudget refreshData={getBudgetList} />
            ) : (
              <p className={`text-sm ${mutedText}`}>
                Select the current month to create a new budget.
              </p>
            )}
          </div>
        </motion.div>

        {/* Month Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Selected Period
            </p>

            <h3 className={`mt-1 text-xl font-bold ${headingText}`}>
              {monthName} {selectedYear}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.88 }}
              type="button"
              onClick={() => changeMonth(-1)}
              className={navButtonClass}
              aria-label="Previous month"
            >
              <ArrowLeft size={18} />
            </motion.button>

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

            <motion.button
              whileTap={{ scale: 0.88 }}
              type="button"
              onClick={() => changeMonth(1)}
              disabled={
                selectedYear === currentDate.year &&
                selectedMonth === currentDate.month
              }
              className={navButtonClass}
              aria-label="Next month"
            >
              <ArrowRight size={18} />
            </motion.button>
          </div>
        </motion.div>

        {/* Monthly Financial Overview */}
        <motion.section
          variants={rise}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm md:p-7"
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-brand/10 blur-3xl" />

          <div className="relative mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-2 flex w-fit items-center gap-2 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-dark dark:text-brand">
                <CircleDollarSign size={14} />
                MONTHLY INCOME & BUDGET
              </div>

              <h2 className={`text-xl font-bold md:text-2xl ${headingText}`}>
                Monthly Financial Overview
              </h2>

              <p className={`mt-1 text-sm ${mutedText}`}>
                See how your income is planned across {monthName}{" "}
                {selectedYear}.
              </p>
            </div>

            <Link
              href="/dashboard/income"
              className="group inline-flex w-fit items-center justify-center rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand hover:text-brand hover:shadow-md"
            >
              Manage Income
              <ArrowRight
                size={16}
                className="ml-2 transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>

          {incomeError ? (
            <div className="relative rounded-xl border border-expense/30 bg-expense/10 p-4 text-sm text-expense">
              {incomeError}
            </div>
          ) : (
            <div className="relative">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {/* Total Income */}
                <motion.div
                  whileHover={{ y: -5 }}
                  className="rounded-2xl border border-brand/30 bg-card p-5 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-emerald-500/10"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand-dark dark:text-brand">
                      <CircleDollarSign size={23} />
                    </div>

                    <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-dark dark:text-brand">
                      {monthName}
                    </span>
                  </div>

                  <p className={`mt-5 text-sm font-medium ${mutedText}`}>
                    Total Income
                  </p>

                  <h3 className="mt-1 text-2xl font-bold text-brand-dark dark:text-brand">
                    <AnimatedNumber value={monthlyIncome} format={formatMoney} />
                  </h3>

                  <p className="mt-2 text-xs text-muted-foreground">
                    Income received during this month
                  </p>
                </motion.div>

                {/* Budget Planned and Total Spent */}
                <div className="grid grid-cols-2 gap-3 lg:col-span-2">
                  {/* Budget Planned */}
                  <div className={`${smallCardClass} border-border`}>
                    <div className="flex items-center gap-2 text-navy dark:text-white">
                      <WalletCards size={18} />

                      <p
                        className={`text-xs font-semibold uppercase tracking-wide ${mutedText}`}
                      >
                        Budget Planned
                      </p>
                    </div>

                    <p className={`mt-3 text-xl font-bold ${headingText}`}>
                      <AnimatedNumber value={totalBudget} format={formatMoney} />
                    </p>
                  </div>

                  {/* Total Spent */}
                  <div className={`${smallCardClass} border-expense/20`}>
                    <div className="flex items-center gap-2 text-expense">
                      <TrendingUp size={18} />

                      <p
                        className={`text-xs font-semibold uppercase tracking-wide ${mutedText}`}
                      >
                        Total Spent
                      </p>
                    </div>

                    <p className={`mt-3 text-xl font-bold ${headingText}`}>
                      <AnimatedNumber value={totalSpent} format={formatMoney} />
                    </p>
                  </div>

                  {/* Remaining Income */}
                  <div
                    className={`col-span-2 rounded-2xl border p-4 shadow-sm ${
                      monthlyIncome === 0
                        ? "border-border bg-card"
                        : isOverAllocated
                          ? "border-expense/30 bg-expense/10"
                          : "border-brand/30 bg-brand/5"
                    }`}
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-muted-foreground">
                          {monthlyIncome === 0
                            ? "Remaining Income"
                            : isOverAllocated
                              ? "Budget Allocation Shortfall"
                              : "Remaining Income"}
                        </p>

                        <p
                          className={`mt-1 text-2xl font-bold ${
                            monthlyIncome === 0
                              ? "text-muted-foreground"
                              : isOverAllocated
                                ? "text-expense"
                                : "text-brand-dark dark:text-brand"
                          }`}
                        >
                          <AnimatedNumber
                            value={Math.abs(remainingIncome)}
                            format={formatMoney}
                          />
                        </p>
                      </div>

                      <p
                        className={`max-w-xs text-xs sm:text-right ${mutedText}`}
                      >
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
              <div className="mt-5 rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-semibold text-foreground">
                      Income Allocation
                    </h3>

                    <p className={`mt-1 text-xs ${mutedText}`}>
                      Percentage of monthly income assigned to budgets
                    </p>
                  </div>

                  <p
                    className={`text-lg font-bold ${
                      isOverAllocated
                        ? "text-expense"
                        : "text-brand-dark dark:text-brand"
                    }`}
                  >
                    {monthlyIncome > 0
                      ? `${incomeAllocation.toFixed(2)}%`
                      : "0.00%"}
                  </p>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${incomeAllocationWidth}%` }}
                    transition={{ duration: 1.1, ease: "easeOut" }}
                    className={`h-full rounded-full ${
                      isOverAllocated
                        ? "bg-linear-to-r from-red-500 to-rose-400"
                        : "bg-linear-to-r from-brand to-teal-400"
                    }`}
                  />
                </div>

                <div
                  className={`mt-3 flex flex-wrap items-center justify-between gap-2 text-xs ${mutedText}`}
                >
                  <span>Allocated: {formatMoney(totalBudget)}</span>

                  <span>
                    {monthlyIncome > 0
                      ? `Unallocated: ${
                          isOverAllocated
                            ? formatMoney(0)
                            : formatMoney(remainingIncome)
                        }`
                      : "No income added for this month"}
                  </span>
                </div>

                {monthlyIncome === 0 && (
                  <p className={`mt-3 text-sm ${mutedText}`}>
                    No income recorded for {monthName} {selectedYear}.{" "}
                    <Link
                      href="/dashboard/income"
                      className="font-semibold text-brand-dark underline underline-offset-2 transition-colors hover:text-brand dark:text-brand"
                    >
                      Add income
                    </Link>{" "}
                    to view your allocation.
                  </p>
                )}

                {isOverAllocated && (
                  <p className="mt-3 text-sm font-medium text-expense">
                    Your budgets exceed your income by{" "}
                    {formatMoney(Math.abs(remainingIncome))}.
                  </p>
                )}
              </div>
            </div>
          )}
        </motion.section>

        {/* Monthly Summary */}
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {/* Total Budget */}
          <motion.div variants={rise} whileHover={{ y: -5 }} className={cardClass}>
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy/5 text-navy dark:bg-white/10 dark:text-white">
                <Wallet size={22} />
              </div>

              <span className="text-xs font-medium text-muted-foreground">
                {monthName}
              </span>
            </div>

            <p className={`mt-5 text-sm font-medium ${mutedText}`}>
              Total Budget
            </p>

            <h3 className={`mt-1 text-2xl font-bold ${headingText}`}>
              <AnimatedNumber value={totalBudget} format={formatMoney} />
            </h3>

            <p className="mt-2 text-xs text-muted-foreground">
              Across {budgetList.length} budgets
            </p>
          </motion.div>

          {/* Total Spent */}
          <motion.div variants={rise} whileHover={{ y: -5 }} className={cardClass}>
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-expense/10 text-expense">
                <TrendingUp size={22} />
              </div>

              <span className="text-xs font-medium text-muted-foreground">
                Spending
              </span>
            </div>

            <p className={`mt-5 text-sm font-medium ${mutedText}`}>
              Total Spent
            </p>

            <h3 className={`mt-1 text-2xl font-bold ${headingText}`}>
              <AnimatedNumber value={totalSpent} format={formatMoney} />
            </h3>

            <p className="mt-2 text-xs text-muted-foreground">
              {totalBudget > 0
                ? `${((totalSpent / totalBudget) * 100).toFixed(1)}% of your budget`
                : "No budget available"}
            </p>
          </motion.div>

          {/* Remaining */}
          <motion.div variants={rise} whileHover={{ y: -5 }} className={cardClass}>
            <div className="flex items-center justify-between">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                  remaining < 0
                    ? "bg-expense/10 text-expense"
                    : "bg-brand/10 text-brand-dark dark:text-brand"
                }`}
              >
                <PiggyBank size={22} />
              </div>

              <span className="text-xs font-medium text-muted-foreground">
                Available
              </span>
            </div>

            <p className={`mt-5 text-sm font-medium ${mutedText}`}>
              Remaining Balance
            </p>

            <h3
              className={`mt-1 text-2xl font-bold ${
                remaining < 0
                  ? "text-expense"
                  : "text-brand-dark dark:text-brand"
              }`}
            >
              <AnimatedNumber value={remaining} format={formatMoney} />
            </h3>

            <p className="mt-2 text-xs text-muted-foreground">
              {remaining < 0
                ? "You exceeded your total budget"
                : "Available for this month"}
            </p>
          </motion.div>
        </motion.div>

        {/* Monthly Comparison */}
        <motion.div
          variants={rise}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-navy p-5 text-white shadow-lg shadow-navy/20 md:p-6"
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-brand/25 blur-3xl" />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <ChartNoAxesCombined size={20} className="text-brand" />

                <h3 className="font-bold text-white">
                  Monthly Spending Comparison
                </h3>
              </div>

              <p className="mt-2 text-sm text-slate-300">
                Compared with{" "}
                {new Date(
                  previousDate.year,
                  previousDate.month - 1
                ).toLocaleString("en-IN", { month: "long" })}{" "}
                {previousDate.year}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-brand ring-1 ring-white/10">
                {spendingDifference > 0 ? (
                  <TrendingUp size={21} />
                ) : (
                  <TrendingDown size={21} />
                )}
              </div>

              <div>
                {spendingChange === null ? (
                  <p className="text-sm font-semibold text-slate-300">
                    No previous spending data
                  </p>
                ) : (
                  <>
                    <p
                      className={`text-xl font-bold ${
                        spendingDifference > 0
                          ? "text-red-400"
                          : spendingDifference < 0
                            ? "text-emerald-400"
                            : "text-slate-200"
                      }`}
                    >
                      {spendingDifference > 0 ? "+" : ""}
                      {spendingChange.toFixed(1)}%
                    </p>

                    <p className="text-xs text-slate-400">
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

          <div className="relative mt-5 grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
            <div>
              <p className="text-xs text-slate-400">Previous month spent</p>

              <p className="mt-1 font-bold text-white">
                {formatMoney(previousSpent)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Current month spent</p>

              <p className="mt-1 font-bold text-brand">
                {formatMoney(totalSpent)}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Budget List Heading */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <History size={20} className="text-brand" />

              <h2 className="text-xl font-bold text-foreground">
                {monthName} Budgets
              </h2>
            </div>

            <p className={`mt-1 text-sm ${mutedText}`}>
              Your budgets and spending for {monthName} {selectedYear}.
            </p>
          </div>

          <span className="w-fit rounded-full bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand-dark dark:text-brand">
            {budgetList.length} Budgets
          </span>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-[220px] animate-pulse rounded-2xl border border-border bg-card p-5"
              >
                <div className="h-10 w-10 rounded-xl bg-muted" />
                <div className="mt-5 h-5 w-32 rounded bg-muted" />
                <div className="mt-5 h-3 w-full rounded bg-muted" />
                <div className="mt-6 h-4 w-full rounded bg-muted" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-expense/30 bg-expense/10 p-5 text-center">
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

        {/* Budget Cards */}
        {!loading && !error && budgetList.length > 0 && (
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            {budgetList.map((budget) => (
              <motion.div key={budget.id} variants={rise}>
                <BudgetItem budget={budget} currency={currency} />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Empty State */}
        {!loading && !error && budgetList.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-5 py-14 text-center shadow-sm"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10 text-brand-dark dark:text-brand"
            >
              <Wallet size={30} />
            </motion.div>

            <h3 className="mt-5 text-lg font-bold text-foreground">
              No budgets for {monthName}
            </h3>

            <p className={`mt-2 max-w-sm text-sm ${mutedText}`}>
              You haven't created any budgets for this month. Create a new
              budget to start tracking your spending.
            </p>
          </motion.div>
        )}
      </div>
    </MotionConfig>
  );
}

export default BudgetList;