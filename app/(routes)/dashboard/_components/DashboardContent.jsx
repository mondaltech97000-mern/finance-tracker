"use client";

import { getCurrencySettings } from "../settings/actions";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, animate, motion, MotionConfig } from "framer-motion";
import {
  Wallet,
  TrendingUp,
  PiggyBank,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  CalendarDays,
  X,
  ShoppingBag,
  Sparkles,
  Plus,
  Pencil,
  Trash2,
  Target,
  Loader2,
  CheckCircle2,
  CircleDollarSign,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import {
  createSavingsGoal,
  updateSavingsGoal,
  deleteSavingsGoal,
} from "./savingsActions";
import FinanceBarChart from "./FinanceBarChart";

const COLORS = [
  "#10b981",
  "#0ea5e9",
  "#14b8a6",
  "#3b82f6",
  "#f59e0b",
  "#64748b",
  "#22c55e",
  "#06b6d4",
];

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

const inView = {
  initial: "hidden",
  whileInView: "show",
  viewport: { once: true, margin: "-60px" },
};

const inputClass =
  "w-full rounded-xl border border-border bg-background py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-brand focus:ring-4 focus:ring-brand/20";

const formatCount = (value) => String(Math.round(value));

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

// Counts a number up smoothly whenever the value changes
function AnimatedNumber({ value, format }) {
  const [display, setDisplay] = useState(0);
  const previous = useRef(0);

  useEffect(() => {
    const controls = animate(previous.current, Number(value) || 0, {
      duration: 1.1,
      ease: "easeOut",
      onUpdate: (latest) => {
        previous.current = latest;
        setDisplay(latest);
      },
    });
    return () => controls.stop();
  }, [value]);

  return <>{format(display)}</>;
}

function DashboardContent({
  userName,
  month,
  year,
  currentMonth,
  currentYear,
  budgets = [],
  expenses = [],
  incomes = [],
  savingsGoals = [],
}) {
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

  const formatMoney = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
  };

  const currencySymbol =
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value || currency;

  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [deletingGoal, setDeletingGoal] = useState(null);
  const [goalName, setGoalName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [savedAmount, setSavedAmount] = useState("");
  const [goalLoading, setGoalLoading] = useState(false);
  const [localGoals, setLocalGoals] = useState(savingsGoals);

  useEffect(() => {
    setLocalGoals(savingsGoals);
  }, [savingsGoals]);

  const monthName = new Date(year, month - 1).toLocaleString("en-IN", {
    month: "long",
  });

  // --------------------------------------------------
  // FINANCIAL SUMMARY
  // --------------------------------------------------
  const totalBudget = useMemo(() => {
    return budgets.reduce(
      (total, budget) => total + Number(budget.amount || 0),
      0
    );
  }, [budgets]);

  const totalSpent = useMemo(() => {
    return expenses.reduce(
      (total, expense) => total + Number(expense.amount || 0),
      0
    );
  }, [expenses]);

  const totalIncome = useMemo(() => {
    return incomes.reduce(
      (total, income) => total + Number(income.amount || 0),
      0
    );
  }, [incomes]);

  const remaining = totalBudget - totalSpent;
  const totalTransactions = expenses.length;

  const spendingPercentage =
    totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

  const netBalance = totalIncome - totalSpent;

  // --------------------------------------------------
  // CATEGORY ANALYSIS
  // --------------------------------------------------
  const categories = useMemo(() => {
    return budgets.map((budget, index) => {
      const categoryExpenses = expenses.filter(
        (expense) => Number(expense.budgetId) === Number(budget.id)
      );

      const spent = categoryExpenses.reduce(
        (total, expense) => total + Number(expense.amount || 0),
        0
      );

      const budgetAmount = Number(budget.amount || 0);

      const percentage =
        budgetAmount > 0 ? Math.min((spent / budgetAmount) * 100, 100) : 0;

      return {
        ...budget,
        spent,
        remaining: budgetAmount - spent,
        percentage,
        transactionCount: categoryExpenses.length,
        expenses: categoryExpenses,
        color: COLORS[index % COLORS.length],
      };
    });
  }, [budgets, expenses]);

  // --------------------------------------------------
  // WEEKLY INCOME AND EXPENSE ANALYTICS
  // --------------------------------------------------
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
        const weekIndex = Math.min(Math.floor((date.day - 1) / 7), 4);
        weeks[weekIndex].expense += Number(expense.amount || 0);
      }
    });

    incomes.forEach((income) => {
      const date = getDateParts(income.receivedAt);

      if (date.month === month && date.year === year) {
        const weekIndex = Math.min(Math.floor((date.day - 1) / 7), 4);
        weeks[weekIndex].income += Number(income.amount || 0);
      }
    });

    return weeks;
  }, [expenses, incomes, month, year]);

  // --------------------------------------------------
  // BUDGET SUMMARY DONUT
  // --------------------------------------------------
  const categoryTotal = categories.reduce(
    (total, category) => total + category.spent,
    0
  );

  let currentPercentage = 0;

  const donutGradient =
    categoryTotal > 0
      ? `conic-gradient(${categories
          .map((category) => {
            const percentage = (category.spent / categoryTotal) * 100;
            const start = currentPercentage;
            currentPercentage += percentage;
            return `${category.color} ${start}% ${currentPercentage}%`;
          })
          .join(", ")})`
      : "conic-gradient(rgba(148,163,184,0.25) 0% 100%)";

  // --------------------------------------------------
  // RECENT TRANSACTIONS
  // --------------------------------------------------
  const recentExpenses = useMemo(() => {
    return [...expenses]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 8);
  }, [expenses]);

  const getCategoryName = (budgetId) => {
    const category = budgets.find(
      (budget) => Number(budget.id) === Number(budgetId)
    );
    return category?.name || "Uncategorized";
  };

  const getCategoryColor = (budgetId) => {
    const index = budgets.findIndex(
      (budget) => Number(budget.id) === Number(budgetId)
    );
    return COLORS[(index >= 0 ? index : 0) % COLORS.length];
  };

  // --------------------------------------------------
  // MONTH AND YEAR NAVIGATION
  // --------------------------------------------------
  const changeMonth = (nextMonth, nextYear) => {
    router.push(`/dashboard?month=${nextMonth}&year=${nextYear}`);
  };

  const goToPreviousMonth = () => {
    const nextMonth = month === 1 ? 12 : month - 1;
    const nextYear = month === 1 ? year - 1 : year;
    changeMonth(nextMonth, nextYear);
  };

  const goToNextMonth = () => {
    const isCurrentMonth = month === currentMonth && year === currentYear;

    if (isCurrentMonth) return;

    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;

    if (
      nextYear > currentYear ||
      (nextYear === currentYear && nextMonth > currentMonth)
    ) {
      return;
    }

    changeMonth(nextMonth, nextYear);
  };

  // --------------------------------------------------
  // SAVINGS GOAL FORM
  // --------------------------------------------------
  const openCreateGoal = () => {
    setEditingGoal(null);
    setGoalName("");
    setTargetAmount("");
    setSavedAmount("0");
    setGoalModalOpen(true);
  };

  const openEditGoal = (goal) => {
    setEditingGoal(goal);
    setGoalName(goal.name);
    setTargetAmount(String(goal.targetAmount));
    setSavedAmount(String(goal.savedAmount));
    setGoalModalOpen(true);
  };

  const closeGoalModal = () => {
    if (goalLoading) return;

    setGoalModalOpen(false);
    setEditingGoal(null);
    setGoalName("");
    setTargetAmount("");
    setSavedAmount("");
  };

  const handleGoalSubmit = async (event) => {
    event.preventDefault();

    const name = goalName.trim();
    const target = Number(targetAmount);
    const saved = Number(savedAmount);

    if (!name) {
      toast.error("Please enter a savings goal name.");
      return;
    }

    if (!Number.isFinite(target) || target <= 0) {
      toast.error("Enter a valid target amount.");
      return;
    }

    if (!Number.isFinite(saved) || saved < 0) {
      toast.error("Enter a valid saved amount.");
      return;
    }

    setGoalLoading(true);

    try {
      const data = {
        name,
        targetAmount: target,
        savedAmount: saved,
      };

      const result = editingGoal
        ? await updateSavingsGoal(editingGoal.id, data)
        : await createSavingsGoal(data);

      if (result?.success === false || result?.error) {
        throw new Error(result.error || "Unable to save savings goal.");
      }

      toast.success(
        editingGoal
          ? "Savings goal updated successfully!"
          : "Savings goal created successfully!"
      );

      closeGoalModal();
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Something went wrong.");
    } finally {
      setGoalLoading(false);
    }
  };

  // --------------------------------------------------
  // DELETE SAVINGS GOAL
  // --------------------------------------------------
  const handleDeleteGoal = async () => {
    if (!deletingGoal) return;

    setGoalLoading(true);

    try {
      const result = await deleteSavingsGoal(deletingGoal.id);

      if (result?.success === false || result?.error) {
        throw new Error(result.error || "Unable to delete savings goal.");
      }

      setLocalGoals((previous) =>
        previous.filter((goal) => goal.id !== deletingGoal.id)
      );

      toast.success("Savings goal deleted successfully!");
      setDeletingGoal(null);
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Unable to delete savings goal.");
    } finally {
      setGoalLoading(false);
    }
  };

  const totalSaved = localGoals.reduce(
    (total, goal) => total + Number(goal.savedAmount || 0),
    0
  );

  const totalGoalTarget = localGoals.reduce(
    (total, goal) => total + Number(goal.targetAmount || 0),
    0
  );

  // --------------------------------------------------
  // SUMMARY CARDS
  // --------------------------------------------------
  const summaryCards = [
    {
      title: "Monthly Total Income",
      amount: totalIncome,
      icon: CircleDollarSign,
      bar: "from-emerald-500 to-teal-500",
      bg: "bg-brand/10",
      iconColor: "text-brand-dark dark:text-brand",
      description: `${incomes.length} income entries this month`,
    },
    {
      title: "Total Budget",
      amount: totalBudget,
      icon: Wallet,
      bar: "from-slate-600 to-slate-400",
      bg: "bg-navy/5 dark:bg-white/10",
      iconColor: "text-navy dark:text-white",
      description: `${budgets.length} active categories`,
    },
    {
      title: "Total Spent",
      amount: totalSpent,
      icon: TrendingUp,
      bar: "from-red-500 to-rose-400",
      bg: "bg-expense/10",
      iconColor: "text-expense",
      description: `${spendingPercentage.toFixed(1)}% of budget used`,
    },
    {
      title: "Remaining Budget",
      amount: remaining,
      icon: PiggyBank,
      bar: "from-teal-500 to-emerald-400",
      bg: "bg-teal-500/10",
      iconColor: "text-teal-600 dark:text-teal-400",
      description: remaining >= 0 ? "Available to spend" : "Over budget",
    },
    {
      title: "Transactions",
      amount: totalTransactions,
      icon: Receipt,
      bar: "from-sky-500 to-blue-500",
      bg: "bg-sky-500/10",
      iconColor: "text-sky-600 dark:text-sky-400",
      description: "Expenses this month",
      isCount: true,
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-hidden bg-background p-4 sm:p-6 lg:p-8">
        {/* Soft background glows */}
        <div className="pointer-events-none absolute -top-20 right-0 h-72 w-72 rounded-full bg-brand/10 blur-[100px]" />
        <div className="pointer-events-none absolute left-1/3 top-1/2 h-72 w-72 rounded-full bg-teal-400/5 blur-[110px]" />

        {/* ---------------- Welcome + month switcher ---------------- */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-center"
        >
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Sparkles size={18} className="text-brand" />
              <span className="text-sm font-semibold text-brand-dark dark:text-brand">
                Financial Overview
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Welcome back, {userName}!
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Here's what's happening with your money.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm">
            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={goToPreviousMonth}
              className="rounded-xl p-2 text-muted-foreground transition hover:bg-muted hover:text-brand"
              aria-label="Previous month"
            >
              <ChevronLeft size={20} />
            </motion.button>

            <div className="flex min-w-[145px] items-center justify-center gap-2 px-2">
              <CalendarDays size={17} className="text-brand" />
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={`${monthName}-${year}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="text-sm font-semibold text-foreground"
                >
                  {monthName} {year}
                </motion.span>
              </AnimatePresence>
            </div>

            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={goToNextMonth}
              disabled={month === currentMonth && year === currentYear}
              className="rounded-xl p-2 text-muted-foreground transition hover:bg-muted hover:text-brand disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Next month"
            >
              <ChevronRight size={20} />
            </motion.button>
          </div>
        </motion.div>

        {/* ---------------- Summary cards ---------------- */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="relative mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5"
        >
          {summaryCards.map((card) => {
            const Icon = card.icon;

            return (
              <motion.div
                key={card.title}
                variants={rise}
                whileHover={{ y: -5 }}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-emerald-500/10"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${card.bg}`}>
                    <Icon size={22} className={card.iconColor} />
                  </div>

                  <span className="text-xs font-medium text-muted-foreground">
                    {monthName}
                  </span>
                </div>

                <p className="mt-5 text-sm font-medium text-muted-foreground">
                  {card.title}
                </p>

                <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                  <AnimatedNumber
                    value={card.amount}
                    format={card.isCount ? formatCount : formatMoney}
                  />
                </h2>

                <p className="mt-2 text-xs text-muted-foreground">
                  {card.description}
                </p>

                <div
                  className={`absolute bottom-0 left-0 h-1 w-full bg-linear-to-r ${card.bar} opacity-80`}
                />
              </motion.div>
            );
          })}
        </motion.div>

        {/* ---------------- Analytics + donut ---------------- */}
        <div className="relative mb-8 grid grid-cols-1 gap-6 xl:grid-cols-3">
          <motion.div
            variants={rise}
            {...inView}
            className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6 xl:col-span-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  Monthly Spending Analytics
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Compare your income and expenses week by week.
                </p>
              </div>

              <div className="flex gap-4 text-xs font-medium text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-brand" />
                  Income
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-expense" />
                  Expenses
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-brand/10 p-4">
                <p className="text-xs font-medium text-brand-dark dark:text-brand">
                  Total Income
                </p>
                <p className="mt-1 text-xl font-bold text-brand-dark dark:text-brand">
                  {formatMoney(totalIncome)}
                </p>
                <div className="mt-1 flex items-center gap-1 text-xs text-brand-dark dark:text-brand">
                  <ArrowUpRight size={14} />
                  Money received
                </div>
              </div>

              <div className="rounded-xl bg-expense/10 p-4">
                <p className="text-xs font-medium text-expense">
                  Total Expenses
                </p>
                <p className="mt-1 text-xl font-bold text-expense">
                  {formatMoney(totalSpent)}
                </p>
                <div className="mt-1 flex items-center gap-1 text-xs text-expense">
                  <ArrowDownRight size={14} />
                  Money spent
                </div>
              </div>

              <div
                className={`rounded-xl p-4 ${
                  netBalance >= 0 ? "bg-sky-500/10" : "bg-expense/10"
                }`}
              >
                <p
                  className={`text-xs font-medium ${
                    netBalance >= 0
                      ? "text-sky-700 dark:text-sky-300"
                      : "text-expense"
                  }`}
                >
                  Net Balance
                </p>
                <p
                  className={`mt-1 text-xl font-bold ${
                    netBalance >= 0
                      ? "text-sky-700 dark:text-sky-300"
                      : "text-expense"
                  }`}
                >
                  {formatMoney(netBalance)}
                </p>
                <div
                  className={`mt-1 text-xs ${
                    netBalance >= 0
                      ? "text-sky-600 dark:text-sky-400"
                      : "text-expense"
                  }`}
                >
                  Income minus expenses
                </div>
              </div>
            </div>

            <div className="mt-8">
              <FinanceBarChart
                data={weeklyData}
                series={[
                  { key: "income", name: "Income", color: "#10b981" },
                  { key: "expense", name: "Expenses", color: "#ef4444" },
                ]}
                formatValue={formatMoney}
              />

              <p className="mt-3 text-center text-xs text-muted-foreground">
                Weekly comparison for {monthName}
              </p>
            </div>
          </motion.div>

          <motion.div
            variants={rise}
            {...inView}
            className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
          >
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Budget Summary
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Spending distribution by category.
              </p>
            </div>

            <div className="my-7 flex justify-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.8, rotate: -40 }}
                whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex h-48 w-48 items-center justify-center rounded-full"
                style={{ background: donutGradient }}
              >
                <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-card shadow-inner">
                  <span className="text-xs font-medium text-muted-foreground">
                    Total Spent
                  </span>
                  <span className="mt-1 text-lg font-bold text-foreground">
                    {formatMoney(categoryTotal)}
                  </span>
                </div>
              </motion.div>
            </div>

            <div className="space-y-3">
              {categories.length > 0 ? (
                categories.map((category) => {
                  const percentage =
                    categoryTotal > 0
                      ? (category.spent / categoryTotal) * 100
                      : 0;

                  return (
                    <div
                      key={category.id}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: category.color }}
                        />
                        <span className="truncate text-sm font-medium text-muted-foreground">
                          {category.name}
                        </span>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold text-foreground">
                          {formatMoney(category.spent)}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {percentage.toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No budget categories available.
                </p>
              )}
            </div>
          </motion.div>
        </div>

        {/* ---------------- Category analysis ---------------- */}
        <div className="relative mb-8">
          <motion.div
            variants={rise}
            {...inView}
            className="mb-5 flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <h2 className="text-xl font-bold text-foreground">
                Category Analysis
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Track spending across your budgets.
              </p>
            </div>

            <span className="rounded-full bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand-dark dark:text-brand">
              {categories.length} Categories
            </span>
          </motion.div>

          {categories.length > 0 ? (
            <motion.div
              variants={stagger}
              {...inView}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
            >
              {categories.map((category) => (
                <motion.button
                  key={category.id}
                  variants={rise}
                  whileHover={{ y: -5 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedCategory(category)}
                  className="group rounded-2xl border border-border bg-card p-5 text-left shadow-sm transition-shadow duration-300 hover:border-brand/40 hover:shadow-xl hover:shadow-emerald-500/10"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-xl text-xl"
                        style={{ backgroundColor: `${category.color}20` }}
                      >
                        {category.icon || "💰"}
                      </div>

                      <div>
                        <h3 className="font-bold text-foreground transition group-hover:text-brand">
                          {category.name}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {category.transactionCount} transactions
                        </p>
                      </div>
                    </div>

                    <ArrowUpRight
                      size={18}
                      className="text-muted-foreground transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-brand"
                    />
                  </div>

                  <div className="mt-6 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Spent</p>
                      <p className="mt-1 text-lg font-bold text-foreground">
                        {formatMoney(category.spent)}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Budget</p>
                      <p className="mt-1 text-sm font-semibold text-muted-foreground">
                        {formatMoney(category.amount)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${category.percentage}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                  </div>

                  <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                    <span>{category.percentage.toFixed(1)}% used</span>
                    <span>{formatMoney(category.remaining)} left</span>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
              <ShoppingBag
                size={35}
                className="mx-auto text-muted-foreground/50"
              />
              <p className="mt-3 font-semibold text-foreground">
                No budget categories found
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Create a budget to start tracking your spending.
              </p>
            </div>
          )}
        </div>

        {/* ---------------- Recent transactions ---------------- */}
        <motion.div
          variants={rise}
          {...inView}
          className="relative mb-8 rounded-2xl border border-border bg-card shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 sm:p-6">
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Recent Transactions
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Your latest expenses for {monthName}.
              </p>
            </div>

            <span className="rounded-lg bg-brand/10 px-3 py-2 text-xs font-semibold text-brand-dark dark:text-brand">
              Latest {recentExpenses.length}
            </span>
          </div>

          {recentExpenses.length > 0 ? (
            <>
              {/* PHONE: one card per transaction */}
              <ul className="divide-y divide-border md:hidden">
                {recentExpenses.map((expense, index) => (
                  <motion.li
                    key={expense.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.35, delay: index * 0.04 }}
                    className="flex items-center gap-3 px-4 py-3.5"
                  >
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-expense/10">
                      <Receipt size={17} className="text-expense" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {expense.name}
                      </p>

                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{
                            backgroundColor: getCategoryColor(expense.budgetId),
                          }}
                        />
                        <span className="truncate">
                          {getCategoryName(expense.budgetId)}
                        </span>
                        <span>·</span>
                        <span className="shrink-0">
                          {formatDate(expense.createdAt)}
                        </span>
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-bold text-expense">
                      - {formatMoney(expense.amount)}
                    </p>
                  </motion.li>
                ))}
              </ul>

              {/* TABLET / DESKTOP: table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="bg-muted/60">
                    <tr className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Expense Name</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4 text-right">Amount</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {recentExpenses.map((expense, index) => (
                      <motion.tr
                        key={expense.id}
                        initial={{ opacity: 0, x: -16 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: index * 0.05 }}
                        className="transition-colors hover:bg-muted/50"
                      >
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-muted-foreground">
                          {formatDate(expense.createdAt)}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-expense/10">
                              <Receipt size={17} className="text-expense" />
                            </div>
                            <span className="font-semibold text-foreground">
                              {expense.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{
                                backgroundColor: getCategoryColor(
                                  expense.budgetId
                                ),
                              }}
                            />
                            {getCategoryName(expense.budgetId)}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-right font-bold text-expense">
                          - {formatMoney(expense.amount)}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="p-10 text-center">
              <Receipt size={35} className="mx-auto text-muted-foreground/50" />
              <p className="mt-3 font-semibold text-foreground">
                No transactions yet
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Your recent expenses will appear here.
              </p>
            </div>
          )}
        </motion.div>

        {/* ---------------- Savings goals ---------------- */}
        <motion.div
          variants={rise}
          {...inView}
          className="relative mb-8 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="rounded-xl bg-brand/10 p-2">
                  <Target
                    size={21}
                    className="text-brand-dark dark:text-brand"
                  />
                </div>
                <h2 className="text-lg font-bold text-foreground">
                  Savings Goals
                </h2>
              </div>

              <p className="mt-2 text-sm text-muted-foreground">
                Set targets and track your savings progress.
              </p>
            </div>

            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={openCreateGoal}
              className="flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-navy shadow-md shadow-emerald-500/25 transition-colors hover:bg-brand-dark hover:text-white"
            >
              <Plus size={17} />
              Add Goal
            </motion.button>
          </div>

          {localGoals.length > 0 && (
            <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-brand/10 p-4">
                <p className="text-xs font-medium text-brand-dark dark:text-brand">
                  Total Saved
                </p>
                <p className="mt-1 text-xl font-bold text-brand-dark dark:text-brand">
                  {formatMoney(totalSaved)}
                </p>
              </div>

              <div className="rounded-xl bg-navy/5 p-4 dark:bg-white/10">
                <p className="text-xs font-medium text-navy dark:text-slate-300">
                  Total Target
                </p>
                <p className="mt-1 text-xl font-bold text-navy dark:text-white">
                  {formatMoney(totalGoalTarget)}
                </p>
              </div>
            </div>
          )}

          {localGoals.length > 0 ? (
            <motion.div
              variants={stagger}
              {...inView}
              className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
            >
              {localGoals.map((goal) => {
                const target = Number(goal.targetAmount || 0);
                const saved = Number(goal.savedAmount || 0);

                const percentage =
                  target > 0 ? Math.min((saved / target) * 100, 100) : 0;

                const completed = saved >= target && target > 0;

                return (
                  <motion.div
                    key={goal.id}
                    variants={rise}
                    whileHover={{ y: -5 }}
                    className="group rounded-2xl border border-border p-5 transition-shadow duration-300 hover:border-brand/40 hover:shadow-xl hover:shadow-emerald-500/10"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10">
                          <PiggyBank
                            size={21}
                            className="text-brand-dark dark:text-brand"
                          />
                        </div>

                        <div>
                          <h3 className="font-bold text-foreground">
                            {goal.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Savings target
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-1">
                        <button
                          onClick={() => openEditGoal(goal)}
                          className="rounded-lg p-2 text-muted-foreground transition hover:bg-brand/10 hover:text-brand"
                          title="Edit goal"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => setDeletingGoal(goal)}
                          className="rounded-lg p-2 text-muted-foreground transition hover:bg-expense/10 hover:text-expense"
                          title="Delete goal"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-6 flex items-end justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Saved amount
                        </p>
                        <p className="mt-1 text-xl font-bold text-brand-dark dark:text-brand">
                          {formatMoney(saved)}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          Target amount
                        </p>
                        <p className="mt-1 text-sm font-semibold text-foreground">
                          {formatMoney(target)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-muted">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${percentage}%` }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 1.1,
                          delay: 0.2,
                          ease: "easeOut",
                        }}
                        className="h-full rounded-full bg-linear-to-r from-brand to-teal-400"
                      />
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs font-semibold text-brand-dark dark:text-brand">
                        {percentage.toFixed(1)}% completed
                      </span>

                      {completed ? (
                        <span className="flex items-center gap-1 text-xs font-semibold text-brand-dark dark:text-brand">
                          <CheckCircle2 size={14} />
                          Completed
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          {formatMoney(Math.max(target - saved, 0))} left
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-muted/40 p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10">
                <Target
                  size={27}
                  className="text-brand-dark dark:text-brand"
                />
              </div>

              <h3 className="mt-4 font-bold text-foreground">
                Start your savings journey
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                Create a savings goal for something important and track your
                progress.
              </p>

              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={openCreateGoal}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-brand-dark hover:text-white"
              >
                <Plus size={17} />
                Create Your First Goal
              </motion.button>
            </div>
          )}
        </motion.div>

        {/* ---------------- Category details modal ---------------- */}
        <AnimatePresence>
          {selectedCategory && (
            <motion.div
              key="category-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
              onClick={() => setSelectedCategory(null)}
            >
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.97 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-card shadow-2xl"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-border p-5">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-xl"
                      style={{
                        backgroundColor: `${selectedCategory.color}20`,
                      }}
                    >
                      {selectedCategory.icon || "💰"}
                    </div>

                    <div>
                      <h2 className="font-bold text-foreground">
                        {selectedCategory.name}
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        Expense history
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedCategory(null)}
                    className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="max-h-[65vh] overflow-y-auto p-5">
                  <div className="mb-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-expense/10 p-4">
                      <p className="text-xs text-expense">Total Spent</p>
                      <p className="mt-1 text-lg font-bold text-expense">
                        {formatMoney(selectedCategory.spent)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-navy/5 p-4 dark:bg-white/10">
                      <p className="text-xs text-navy dark:text-slate-300">
                        Budget Amount
                      </p>
                      <p className="mt-1 text-lg font-bold text-navy dark:text-white">
                        {formatMoney(selectedCategory.amount)}
                      </p>
                    </div>
                  </div>

                  {selectedCategory.expenses.length > 0 ? (
                    <div className="space-y-3">
                      {[...selectedCategory.expenses]
                        .sort(
                          (a, b) =>
                            new Date(b.createdAt) - new Date(a.createdAt)
                        )
                        .map((expense) => (
                          <div
                            key={expense.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-border p-4 transition hover:bg-muted/50"
                          >
                            <div className="flex items-center gap-3">
                              <div className="rounded-xl bg-expense/10 p-2.5">
                                <Receipt size={18} className="text-expense" />
                              </div>

                              <div>
                                <p className="font-semibold text-foreground">
                                  {expense.name}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                  {formatDate(expense.createdAt)}
                                </p>
                              </div>
                            </div>

                            <p className="shrink-0 font-bold text-expense">
                              - {formatMoney(expense.amount)}
                            </p>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <div className="py-10 text-center">
                      <Receipt
                        size={30}
                        className="mx-auto text-muted-foreground/50"
                      />
                      <p className="mt-3 text-sm text-muted-foreground">
                        No expenses in this category yet.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ---------------- Create / edit goal modal ---------------- */}
        <AnimatePresence>
          {goalModalOpen && (
            <motion.div
              key="goal-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
              onClick={closeGoalModal}
            >
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.97 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-md overflow-hidden rounded-2xl bg-card shadow-2xl"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-border p-5">
                  <div>
                    <h2 className="text-lg font-bold text-foreground">
                      {editingGoal
                        ? "Edit Savings Goal"
                        : "Create Savings Goal"}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Manage your savings target and progress.
                    </p>
                  </div>

                  <button
                    onClick={closeGoalModal}
                    disabled={goalLoading}
                    className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted disabled:opacity-50"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleGoalSubmit} className="space-y-5 p-5">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-foreground">
                      Goal Name
                    </label>

                    <input
                      type="text"
                      value={goalName}
                      onChange={(event) => setGoalName(event.target.value)}
                      placeholder="e.g. New Laptop, Vacation..."
                      maxLength={100}
                      required
                      className={`${inputClass} px-4`}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-foreground">
                      Target Amount ({currencySymbol})
                    </label>

                    <div className="relative">
                      <CircleDollarSign
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      />

                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={targetAmount}
                        onChange={(event) =>
                          setTargetAmount(event.target.value)
                        }
                        placeholder="Enter target amount"
                        required
                        className={`${inputClass} pl-10 pr-4`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-foreground">
                      Amount Already Saved ({currencySymbol})
                    </label>

                    <div className="relative">
                      <PiggyBank
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      />

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={savedAmount}
                        onChange={(event) => setSavedAmount(event.target.value)}
                        placeholder="Enter saved amount"
                        required
                        className={`${inputClass} pl-10 pr-4`}
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeGoalModal}
                      disabled={goalLoading}
                      className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={goalLoading}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-navy shadow-md shadow-emerald-500/25 transition hover:bg-brand-dark hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {goalLoading ? (
                        <>
                          <Loader2 size={17} className="animate-spin" />
                          Saving...
                        </>
                      ) : editingGoal ? (
                        "Update Goal"
                      ) : (
                        "Create Goal"
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ---------------- Delete goal modal ---------------- */}
        <AnimatePresence>
          {deletingGoal && (
            <motion.div
              key="delete-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
              onClick={() => {
                if (!goalLoading) setDeletingGoal(null);
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.97 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-sm rounded-2xl bg-card p-6 text-center shadow-2xl"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-expense/10">
                  <Trash2 size={25} className="text-expense" />
                </div>

                <h2 className="mt-4 text-lg font-bold text-foreground">
                  Delete Savings Goal?
                </h2>

                <p className="mt-2 text-sm text-muted-foreground">
                  Are you sure you want to delete{" "}
                  <span className="font-semibold text-foreground">
                    {deletingGoal.name}
                  </span>
                  ? This action cannot be undone.
                </p>

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => setDeletingGoal(null)}
                    disabled={goalLoading}
                    className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleDeleteGoal}
                    disabled={goalLoading}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-expense px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-60"
                  >
                    {goalLoading ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Trash2 size={17} />
                    )}
                    Delete
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default DashboardContent;