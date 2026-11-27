"use client";

import { getCurrencySettings } from "../settings/actions";
import React, { useEffect, useMemo, useState } from "react";

import { useRouter } from "next/navigation";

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

  ChartColumnIncreasing,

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

const COLORS = [

  "#6366f1",

  "#8b5cf6",

  "#06b6d4",

  "#f59e0b",

  "#ec4899",

  "#10b981",

  "#f97316",

  "#3b82f6",

];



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

const currencySymbol = new Intl.NumberFormat("en-IN", {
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

  const monthName = new Date(year, month - 1).toLocaleString(

    "en-IN",

    { month: "long" }

  );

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

    totalBudget > 0

      ? Math.min((totalSpent / totalBudget) * 100, 100)

      : 0;

  const netBalance = totalIncome - totalSpent;

  // --------------------------------------------------

  // CATEGORY ANALYSIS

  // --------------------------------------------------

  const categories = useMemo(() => {

    return budgets.map((budget, index) => {

      const categoryExpenses = expenses.filter(

        (expense) =>

          Number(expense.budgetId) === Number(budget.id)

      );

      const spent = categoryExpenses.reduce(

        (total, expense) =>

          total + Number(expense.amount || 0),

        0

      );

      const budgetAmount = Number(budget.amount || 0);

      const percentage =

        budgetAmount > 0

          ? Math.min((spent / budgetAmount) * 100, 100)

          : 0;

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

        const weekIndex = Math.min(

          Math.floor((date.day - 1) / 7),

          4

        );

        weeks[weekIndex].expense += Number(expense.amount || 0);

      }

    });

    incomes.forEach((income) => {

      const date = getDateParts(income.receivedAt);

      if (date.month === month && date.year === year) {

        const weekIndex = Math.min(

          Math.floor((date.day - 1) / 7),

          4

        );

        weeks[weekIndex].income += Number(income.amount || 0);

      }

    });

    return weeks;

  }, [expenses, incomes, month, year]);

  const maxWeeklyAmount = Math.max(

    ...weeklyData.map((week) =>

      Math.max(week.income, week.expense)

    ),

    1

  );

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

            const percentage =

              (category.spent / categoryTotal) * 100;

            const start = currentPercentage;

            currentPercentage += percentage;

            return `${category.color} ${start}% ${currentPercentage}%`;

          })

          .join(", ")})`

      : "conic-gradient(#e5e7eb 0% 100%)";

  // --------------------------------------------------

  // RECENT TRANSACTIONS

  // --------------------------------------------------

  const recentExpenses = useMemo(() => {

    return [...expenses]

      .sort(

        (a, b) =>

          new Date(b.createdAt) - new Date(a.createdAt)

      )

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

    router.push(

      `/dashboard?month=${nextMonth}&year=${nextYear}`

    );

  };

  const goToPreviousMonth = () => {

    const nextMonth = month === 1 ? 12 : month - 1;

    const nextYear = month === 1 ? year - 1 : year;

    changeMonth(nextMonth, nextYear);

  };

  const goToNextMonth = () => {

    const isCurrentMonth =

      month === currentMonth && year === currentYear;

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

        throw new Error(

          result.error || "Unable to save savings goal."

        );

      }

      toast.success(

        editingGoal

          ? "Savings goal updated successfully!"

          : "Savings goal created successfully!"

      );

      closeGoalModal();

      router.refresh();

    } catch (error) {

      toast.error(

        error.message || "Something went wrong."

      );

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

        throw new Error(

          result.error || "Unable to delete savings goal."

        );

      }

      setLocalGoals((previous) =>

        previous.filter((goal) => goal.id !== deletingGoal.id)

      );

      toast.success("Savings goal deleted successfully!");

      setDeletingGoal(null);

      router.refresh();

    } catch (error) {

      toast.error(

        error.message || "Unable to delete savings goal."

      );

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

      color: "from-emerald-500 to-teal-600",

      bg: "bg-emerald-50",

      iconColor: "text-emerald-600",

      description: `${incomes.length} income entries this month`,

    },

    {

      title: "Total Budget",

      amount: totalBudget,

      icon: Wallet,

      color: "from-indigo-500 to-blue-600",

      bg: "bg-indigo-50",

      iconColor: "text-indigo-600",

      description: `${budgets.length} active categories`,

    },

    {

      title: "Total Spent",

      amount: totalSpent,

      icon: TrendingUp,

      color: "from-violet-500 to-purple-600",

      bg: "bg-violet-50",

      iconColor: "text-violet-600",

      description: `${spendingPercentage.toFixed(1)}% of budget used`,

    },

    {

      title: "Remaining Budget",

      amount: remaining,

      icon: PiggyBank,

      color: "from-emerald-500 to-green-600",

      bg: "bg-emerald-50",

      iconColor: "text-emerald-600",

      description:

        remaining >= 0 ? "Available to spend" : "Over budget",

    },

    {

      title: "Transactions",

      amount: totalTransactions,

      icon: Receipt,

      color: "from-orange-500 to-amber-600",

      bg: "bg-orange-50",

      iconColor: "text-orange-600",

      description: "Expenses this month",

      isCount: true,

    },

  ];

  return (

    <div className="min-h-screen bg-slate-50/70 dark:bg-gray-950 p-4 sm:p-6 lg:p-8">

      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

        <div>

          <div className="mb-2 flex items-center gap-2">

            <Sparkles size={18} className="text-indigo-500 dark:text-indigo-300" />

            <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-300">

              Financial Overview

            </span>

          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100 sm:text-3xl">

            Welcome back, {userName}!

          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-gray-400">

            Here's what's happening with your money.

          </p>

        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-2 shadow-sm">

          <button

            onClick={goToPreviousMonth}

            className="rounded-xl p-2 text-slate-500 dark:text-gray-400 transition hover:bg-slate-100 dark:hover:bg-gray-800 hover:text-indigo-600"

            aria-label="Previous month"

          >

            <ChevronLeft size={20} />

          </button>

          <div className="flex min-w-[145px] items-center justify-center gap-2 px-2">

            <CalendarDays size={17} className="text-indigo-500 dark:text-indigo-300" />

            <span className="text-sm font-semibold text-slate-800 dark:text-gray-100">

              {monthName} {year}

            </span>

          </div>

          <button

            onClick={goToNextMonth}

            disabled={

              month === currentMonth && year === currentYear

            }

            className="rounded-xl p-2 text-slate-500 dark:text-gray-400 transition hover:bg-slate-100 dark:hover:bg-gray-800 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-30"

            aria-label="Next month"

          >

            <ChevronRight size={20} />

          </button>

        </div>

      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">

        {summaryCards.map((card, index) => {

          const Icon = card.icon;

          return (

            <div

              key={card.title}

              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"

            >

              <div className="flex items-center justify-between">

                <div className={`rounded-xl p-3 ${card.bg}`}>

                  <Icon

                    size={22}

                    className={card.iconColor}

                  />

                </div>

                <span className="text-xs font-medium text-slate-400 dark:text-gray-500">

                  {monthName}

                </span>

              </div>

              <p className="mt-5 text-sm font-medium text-slate-500 dark:text-gray-400">

                {card.title}

              </p>

              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100">

                {card.isCount

                  ? card.amount

                  : formatMoney(card.amount)}

              </h2>

              <p className="mt-2 text-xs text-slate-400 dark:text-gray-500">

                {card.description}

              </p>

              <div

                className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${card.color} opacity-80`}

              />

            </div>

          );

        })}

      </div>

      <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm xl:col-span-2 sm:p-6">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div>

              <h2 className="text-lg font-bold text-slate-900 dark:text-gray-100">

                Monthly Spending Analytics

              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">

                Compare your income and expenses week by week.

              </p>

            </div>

            <div className="flex gap-4 text-xs font-medium">

              <div className="flex items-center gap-2">

                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />

                Income

              </div>

              <div className="flex items-center gap-2">

                <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />

                Expenses

              </div>

            </div>

          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">

            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/10 p-4">

              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">

                Total Income

              </p>

              <p className="mt-1 text-xl font-bold text-emerald-700 dark:text-emerald-300">

                {formatMoney(totalIncome)}

              </p>

              <div className="mt-1 flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-300">

                <ArrowUpRight size={14} />

                Money received

              </div>

            </div>

            <div className="rounded-xl bg-violet-50 dark:bg-violet-500/10 p-4">

              <p className="text-xs font-medium text-violet-700 dark:text-violet-300">

                Total Expenses

              </p>

              <p className="mt-1 text-xl font-bold text-violet-700 dark:text-violet-300">

                {formatMoney(totalSpent)}

              </p>

              <div className="mt-1 flex items-center gap-1 text-xs text-violet-600 dark:text-violet-300">

                <ArrowDownRight size={14} />

                Money spent

              </div>

            </div>

            <div className={`rounded-xl p-4 ${

              netBalance >= 0

                ? "bg-blue-50"

                : "bg-rose-50"

            }`}>

              <p className={`text-xs font-medium ${

                netBalance >= 0

                  ? "text-blue-700"

                  : "text-rose-700"

              }`}>

                Net Balance

              </p>

              <p className={`mt-1 text-xl font-bold ${

                netBalance >= 0

                  ? "text-blue-700"

                  : "text-rose-700"

              }`}>

                {formatMoney(netBalance)}

              </p>

              <div className={`mt-1 text-xs ${

                netBalance >= 0

                  ? "text-blue-600"

                  : "text-rose-600"

              }`}>

                Income minus expenses

              </div>

            </div>

          </div>

          <div className="mt-8">

            <div className="flex h-56 items-end justify-around gap-3 border-b border-slate-100 dark:border-gray-800 pb-2">

              {weeklyData.map((week) => {

                const incomeHeight =

                  (week.income / maxWeeklyAmount) * 100;

                const expenseHeight =

                  (week.expense / maxWeeklyAmount) * 100;

                return (

                  <div

                    key={week.label}

                    className="flex h-full flex-1 flex-col items-center justify-end"

                  >

                    <div className="flex h-full w-full items-end justify-center gap-1 sm:gap-3">

                      <div

                        className="group relative w-5 max-w-8 rounded-t-md bg-emerald-500 transition-all duration-700 hover:bg-emerald-600 sm:w-8"

                        style={{

                          height: `${Math.max(incomeHeight, week.income > 0 ? 3 : 0)}%`,

                        }}

                        title={`Income: ${formatMoney(week.income)}`}

                      />

                      <div

                        className="group relative w-5 max-w-8 rounded-t-md bg-violet-500 transition-all duration-700 hover:bg-violet-600 sm:w-8"

                        style={{

                          height: `${Math.max(expenseHeight, week.expense > 0 ? 3 : 0)}%`,

                        }}

                        title={`Expenses: ${formatMoney(week.expense)}`}

                      />

                    </div>

                    <span className="mt-3 text-[10px] font-medium text-slate-500 dark:text-gray-400 sm:text-xs">

                      {week.label}

                    </span>

                  </div>

                );

              })}

            </div>

            <p className="mt-3 text-center text-xs text-slate-400 dark:text-gray-500">

              Weekly comparison for {monthName}

            </p>

          </div>

        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm sm:p-6">

          <div>

            <h2 className="text-lg font-bold text-slate-900 dark:text-gray-100">

              Budget Summary

            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">

              Spending distribution by category.

            </p>

          </div>

          <div className="my-7 flex justify-center">

            <div

              className="relative flex h-48 w-48 items-center justify-center rounded-full transition-all duration-500"

              style={{

                background: donutGradient,

              }}

            >

              <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white dark:bg-gray-900 shadow-inner">

                <span className="text-xs font-medium text-slate-400 dark:text-gray-500">

                  Total Spent

                </span>

                <span className="mt-1 text-lg font-bold text-slate-900 dark:text-gray-100">

                  {formatMoney(categoryTotal)}

                </span>

              </div>

            </div>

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

                        style={{

                          backgroundColor: category.color,

                        }}

                      />

                      <span className="truncate text-sm font-medium text-slate-600 dark:text-gray-300">

                        {category.name}

                      </span>

                    </div>

                    <div className="shrink-0 text-right">

                      <p className="text-sm font-semibold text-slate-800 dark:text-gray-100">

                        {formatMoney(category.spent)}

                      </p>

                      <p className="text-[10px] text-slate-400 dark:text-gray-500">

                        {percentage.toFixed(1)}%

                      </p>

                    </div>

                  </div>

                );

              })

            ) : (

              <p className="py-4 text-center text-sm text-slate-400 dark:text-gray-500">

                No budget categories available.

              </p>

            )}

          </div>

        </div>

      </div>

      <div className="mb-8">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <div>

            <h2 className="text-xl font-bold text-slate-900 dark:text-gray-100">

              Category Analysis

            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">

              Track spending across your budgets.

            </p>

          </div>

          <span className="rounded-full bg-indigo-50 dark:bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300">

            {categories.length} Categories

          </span>

        </div>

        {categories.length > 0 ? (

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

            {categories.map((category) => (

              <button

                key={category.id}

                onClick={() => setSelectedCategory(category)}

                className="group rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 dark:hover:border-indigo-500/40 hover:shadow-lg"

              >

                <div className="flex items-center justify-between">

                  <div className="flex items-center gap-3">

                    <div

                      className="flex h-12 w-12 items-center justify-center rounded-xl text-xl"

                      style={{

                        backgroundColor: `${category.color}15`,

                      }}

                    >

                      {category.icon || "💰"}

                    </div>

                    <div>

                      <h3 className="font-bold text-slate-800 dark:text-gray-100 transition group-hover:text-indigo-600">

                        {category.name}

                      </h3>

                      <p className="text-xs text-slate-400 dark:text-gray-500">

                        {category.transactionCount} transactions

                      </p>

                    </div>

                  </div>

                  <ArrowUpRight

                    size={18}

                    className="text-slate-300 dark:text-gray-600 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-indigo-500"

                  />

                </div>

                <div className="mt-6 flex items-end justify-between">

                  <div>

                    <p className="text-xs text-slate-400 dark:text-gray-500">

                      Spent

                    </p>

                    <p className="mt-1 text-lg font-bold text-slate-900 dark:text-gray-100">

                      {formatMoney(category.spent)}

                    </p>

                  </div>

                  <div className="text-right">

                    <p className="text-xs text-slate-400 dark:text-gray-500">

                      Budget

                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-600 dark:text-gray-300">

                      {formatMoney(category.amount)}

                    </p>

                  </div>

                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-gray-800">

                  <div

                    className="h-full rounded-full transition-all duration-700"

                    style={{

                      width: `${category.percentage}%`,

                      backgroundColor: category.color,

                    }}

                  />

                </div>

                <div className="mt-2 flex justify-between text-xs text-slate-400 dark:text-gray-500">

                  <span>

                    {category.percentage.toFixed(1)}% used

                  </span>

                  <span>

                    {formatMoney(category.remaining)} left

                  </span>

                </div>

              </button>

            ))}

          </div>

        ) : (

          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-10 text-center">

            <ShoppingBag

              size={35}

              className="mx-auto text-slate-300 dark:text-gray-600"

            />

            <p className="mt-3 font-semibold text-slate-700 dark:text-gray-200">

              No budget categories found

            </p>

            <p className="mt-1 text-sm text-slate-400 dark:text-gray-500">

              Create a budget to start tracking your spending.

            </p>

          </div>

        )}

      </div>

      <div className="mb-8 rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-gray-800 p-5 sm:p-6">

          <div>

            <h2 className="text-lg font-bold text-slate-900 dark:text-gray-100">

              Recent Transactions

            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">

              Your latest expenses for {monthName}.

            </p>

          </div>

          <span className="rounded-lg bg-indigo-50 dark:bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">

            Latest {recentExpenses.length}

          </span>

        </div>

        {recentExpenses.length > 0 ? (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[650px] text-left">

              <thead className="bg-slate-50 dark:bg-gray-900">

                <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">

                  <th className="px-6 py-4">Date</th>

                  <th className="px-6 py-4">Expense Name</th>

                  <th className="px-6 py-4">Category</th>

                  <th className="px-6 py-4 text-right">Amount</th>

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-gray-800">

                {recentExpenses.map((expense) => (

                  <tr

                    key={expense.id}

                    className="transition hover:bg-slate-50/80 dark:hover:bg-gray-800/80"

                  >

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500 dark:text-gray-400">

                      {formatDate(expense.createdAt)}

                    </td>

                    <td className="px-6 py-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-500/10">

                          <Receipt

                            size={17}

                            className="text-violet-600 dark:text-violet-300"

                          />

                        </div>

                        <span className="font-semibold text-slate-800 dark:text-gray-100">

                          {expense.name}

                        </span>

                      </div>

                    </td>

                    <td className="px-6 py-4">

                      <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 dark:bg-gray-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-gray-300">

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

                    <td className="whitespace-nowrap px-6 py-4 text-right font-bold text-rose-600 dark:text-rose-300">

                      - {formatMoney(expense.amount)}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        ) : (

          <div className="p-10 text-center">

            <Receipt

              size={35}

              className="mx-auto text-slate-300 dark:text-gray-600"

            />

            <p className="mt-3 font-semibold text-slate-700 dark:text-gray-200">

              No transactions yet

            </p>

            <p className="mt-1 text-sm text-slate-400 dark:text-gray-500">

              Your recent expenses will appear here.

            </p>

          </div>

        )}

      </div>

      <div className="mb-8 rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm sm:p-6">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

          <div>

            <div className="flex items-center gap-2">

              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/10 p-2">

                <Target

                  size={21}

                  className="text-emerald-600 dark:text-emerald-300"

                />

              </div>

              <h2 className="text-lg font-bold text-slate-900 dark:text-gray-100">

                Savings Goals

              </h2>

            </div>

            <p className="mt-2 text-sm text-slate-500 dark:text-gray-400">

              Set targets and track your savings progress.

            </p>

          </div>

          <button

            onClick={openCreateGoal}

            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-lg"

          >

            <Plus size={17} />

            Add Goal

          </button>

        </div>

        {localGoals.length > 0 && (

          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">

            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/10 p-4">

              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">

                Total Saved

              </p>

              <p className="mt-1 text-xl font-bold text-emerald-700 dark:text-emerald-300">

                {formatMoney(totalSaved)}

              </p>

            </div>

            <div className="rounded-xl bg-indigo-50 dark:bg-indigo-500/10 p-4">

              <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">

                Total Target

              </p>

              <p className="mt-1 text-xl font-bold text-indigo-700 dark:text-indigo-300">

                {formatMoney(totalGoalTarget)}

              </p>

            </div>

          </div>

        )}

        {localGoals.length > 0 ? (

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

            {localGoals.map((goal) => {

              const target = Number(goal.targetAmount || 0);

              const saved = Number(goal.savedAmount || 0);

              const percentage =

                target > 0

                  ? Math.min((saved / target) * 100, 100)

                  : 0;

              const completed = saved >= target && target > 0;

              return (

                <div

                  key={goal.id}

                  className="group rounded-2xl border border-slate-200 dark:border-gray-800 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 dark:hover:border-emerald-500/40 hover:shadow-lg"

                >

                  <div className="flex items-start justify-between">

                    <div className="flex items-center gap-3">

                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10">

                        <PiggyBank

                          size={21}

                          className="text-emerald-600 dark:text-emerald-300"

                        />

                      </div>

                      <div>

                        <h3 className="font-bold text-slate-800 dark:text-gray-100">

                          {goal.name}

                        </h3>

                        <p className="mt-0.5 text-xs text-slate-400 dark:text-gray-500">

                          Savings target

                        </p>

                      </div>

                    </div>

                    <div className="flex gap-1">

                      <button

                        onClick={() => openEditGoal(goal)}

                        className="rounded-lg p-2 text-slate-400 dark:text-gray-500 transition hover:bg-indigo-50 hover:text-indigo-600"

                        title="Edit goal"

                      >

                        <Pencil size={16} />

                      </button>

                      <button

                        onClick={() => setDeletingGoal(goal)}

                        className="rounded-lg p-2 text-slate-400 dark:text-gray-500 transition hover:bg-rose-50 hover:text-rose-600"

                        title="Delete goal"

                      >

                        <Trash2 size={16} />

                      </button>

                    </div>

                  </div>

                  <div className="mt-6 flex items-end justify-between">

                    <div>

                      <p className="text-xs text-slate-400 dark:text-gray-500">

                        Saved amount

                      </p>

                      <p className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-300">

                        {formatMoney(saved)}

                      </p>

                    </div>

                    <div className="text-right">

                      <p className="text-xs text-slate-400 dark:text-gray-500">

                        Target amount

                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-gray-200">

                        {formatMoney(target)}

                      </p>

                    </div>

                  </div>

                  <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-gray-800">

                    <div

                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-green-600 transition-all duration-700"

                      style={{

                        width: `${percentage}%`,

                      }}

                    />

                  </div>

                  <div className="mt-3 flex items-center justify-between">

                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-300">

                      {percentage.toFixed(1)}% completed

                    </span>

                    {completed ? (

                      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-300">

                        <CheckCircle2 size={14} />

                        Completed

                      </span>

                    ) : (

                      <span className="text-xs text-slate-400 dark:text-gray-500">

                        {formatMoney(Math.max(target - saved, 0))} left

                      </span>

                    )}

                  </div>

                </div>

              );

            })}

          </div>

        ) : (

          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-gray-700 bg-slate-50/70 dark:bg-gray-950 p-10 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/10">

              <Target

                size={27}

                className="text-emerald-600 dark:text-emerald-300"

              />

            </div>

            <h3 className="mt-4 font-bold text-slate-800 dark:text-gray-100">

              Start your savings journey

            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500 dark:text-gray-400">

              Create a savings goal for something important and track your progress.

            </p>

            <button

              onClick={openCreateGoal}

              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"

            >

              <Plus size={17} />

              Create Your First Goal

            </button>

          </div>

        )}

      </div>

      {selectedCategory && (

        <div

          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"

          onClick={() => setSelectedCategory(null)}

        >

          <div

            className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white dark:bg-gray-900 shadow-2xl"

            onClick={(event) => event.stopPropagation()}

          >

            <div className="flex items-center justify-between border-b border-slate-100 dark:border-gray-800 p-5">

              <div className="flex items-center gap-3">

                <div

                  className="flex h-11 w-11 items-center justify-center rounded-xl text-xl"

                  style={{

                    backgroundColor: `${selectedCategory.color}15`,

                  }}

                >

                  {selectedCategory.icon || "💰"}

                </div>

                <div>

                  <h2 className="font-bold text-slate-900 dark:text-gray-100">

                    {selectedCategory.name}

                  </h2>

                  <p className="text-xs text-slate-400 dark:text-gray-500">

                    Expense history

                  </p>

                </div>

              </div>

              <button

                onClick={() => setSelectedCategory(null)}

                className="rounded-lg p-2 text-slate-400 dark:text-gray-500 transition hover:bg-slate-100 dark:hover:bg-gray-800 hover:text-slate-700 dark:hover:text-gray-100"

              >

                <X size={20} />

              </button>

            </div>

            <div className="max-h-[65vh] overflow-y-auto p-5">

              <div className="mb-5 grid grid-cols-2 gap-3">

                <div className="rounded-xl bg-violet-50 dark:bg-violet-500/10 p-4">

                  <p className="text-xs text-violet-600 dark:text-violet-300">

                    Total Spent

                  </p>

                  <p className="mt-1 text-lg font-bold text-violet-700 dark:text-violet-300">

                    {formatMoney(selectedCategory.spent)}

                  </p>

                </div>

                <div className="rounded-xl bg-indigo-50 dark:bg-indigo-500/10 p-4">

                  <p className="text-xs text-indigo-600 dark:text-indigo-300">

                    Budget Amount

                  </p>

                  <p className="mt-1 text-lg font-bold text-indigo-700 dark:text-indigo-300">

                    {formatMoney(selectedCategory.amount)}

                  </p>

                </div>

              </div>

              {selectedCategory.expenses.length > 0 ? (

                <div className="space-y-3">

                  {[...selectedCategory.expenses]

                    .sort(

                      (a, b) =>

                        new Date(b.createdAt) -

                        new Date(a.createdAt)

                    )

                    .map((expense) => (

                      <div

                        key={expense.id}

                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 dark:border-gray-800 p-4 transition hover:bg-slate-50 dark:hover:bg-gray-800"

                      >

                        <div className="flex items-center gap-3">

                          <div className="rounded-xl bg-violet-50 dark:bg-violet-500/10 p-2.5">

                            <Receipt

                              size={18}

                              className="text-violet-600 dark:text-violet-300"

                            />

                          </div>

                          <div>

                            <p className="font-semibold text-slate-800 dark:text-gray-100">

                              {expense.name}

                            </p>

                            <p className="mt-1 text-xs text-slate-400 dark:text-gray-500">

                              {formatDate(expense.createdAt)}

                            </p>

                          </div>

                        </div>

                        <p className="shrink-0 font-bold text-rose-600 dark:text-rose-300">

                          - {formatMoney(expense.amount)}

                        </p>

                      </div>

                    ))}

                </div>

              ) : (

                <div className="py-10 text-center">

                  <Receipt

                    size={30}

                    className="mx-auto text-slate-300 dark:text-gray-600"

                  />

                  <p className="mt-3 text-sm text-slate-500 dark:text-gray-400">

                    No expenses in this category yet.

                  </p>

                </div>

              )}

            </div>

          </div>

        </div>

      )}

      {goalModalOpen && (

        <div

          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"

          onClick={closeGoalModal}

        >

          <div

            className="w-full max-w-md overflow-hidden rounded-2xl bg-white dark:bg-gray-900 shadow-2xl"

            onClick={(event) => event.stopPropagation()}

          >

            <div className="flex items-center justify-between border-b border-slate-100 dark:border-gray-800 p-5">

              <div>

                <h2 className="text-lg font-bold text-slate-900 dark:text-gray-100">

                  {editingGoal ? "Edit Savings Goal" : "Create Savings Goal"}

                </h2>

                <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">

                  Manage your savings target and progress.

                </p>

              </div>

              <button

                onClick={closeGoalModal}

                disabled={goalLoading}

                className="rounded-lg p-2 text-slate-400 dark:text-gray-500 transition hover:bg-slate-100 dark:hover:bg-gray-800 disabled:opacity-50"

              >

                <X size={20} />

              </button>

            </div>

            <form

              onSubmit={handleGoalSubmit}

              className="space-y-5 p-5"

            >

              <div>

                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-gray-200">

                  Goal Name

                </label>

                <input

                  type="text"

                  value={goalName}

                  onChange={(event) =>

                    setGoalName(event.target.value)

                  }

                  placeholder="e.g. New Laptop, Vacation..."

                  maxLength={100}

                  required

                  className="w-full rounded-xl border border-slate-200 dark:border-gray-800 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"

                />

              </div>

              <div>

                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-gray-200">

                Target Amount ({currencySymbol})

                </label>

                <div className="relative">

                  <CircleDollarSign

                    size={18}

                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500"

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

                    className="w-full rounded-xl border border-slate-200 dark:border-gray-800 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"

                  />

                </div>

              </div>

              <div>

                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-gray-200">

               Amount Already Saved ({currencySymbol})

                </label>

                <div className="relative">

                  <PiggyBank

                    size={18}

                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500"

                  />

                  <input

                    type="number"

                    min="0"

                    step="0.01"

                    value={savedAmount}

                    onChange={(event) =>

                      setSavedAmount(event.target.value)

                    }

                    placeholder="Enter saved amount"

                    required

                    className="w-full rounded-xl border border-slate-200 dark:border-gray-800 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"

                  />

                </div>

              </div>

              <div className="flex gap-3 pt-2">

                <button

                  type="button"

                  onClick={closeGoalModal}

                  disabled={goalLoading}

                  className="flex-1 rounded-xl border border-slate-200 dark:border-gray-800 px-4 py-3 text-sm font-semibold text-slate-600 dark:text-gray-300 transition hover:bg-slate-50 dark:hover:bg-gray-800 disabled:opacity-50"

                >

                  Cancel

                </button>

                <button

                  type="submit"

                  disabled={goalLoading}

                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"

                >

                  {goalLoading ? (

                    <>

                      <Loader2

                        size={17}

                        className="animate-spin"

                      />

                      Saving...

                    </>

                  ) : (

                    editingGoal ? "Update Goal" : "Create Goal"

                  )}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {deletingGoal && (

        <div

          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"

          onClick={() => {

            if (!goalLoading) setDeletingGoal(null);

          }}

        >

          <div

            className="w-full max-w-sm rounded-2xl bg-white dark:bg-gray-900 p-6 text-center shadow-2xl"

            onClick={(event) => event.stopPropagation()}

          >

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-500/10">

              <Trash2

                size={25}

                className="text-rose-600 dark:text-rose-300"

              />

            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-gray-100">

              Delete Savings Goal?

            </h2>

            <p className="mt-2 text-sm text-slate-500 dark:text-gray-400">

              Are you sure you want to delete{" "}

              <span className="font-semibold text-slate-800 dark:text-gray-100">

                {deletingGoal.name}

              </span>

              ? This action cannot be undone.

            </p>

            <div className="mt-6 flex gap-3">

              <button

                onClick={() => setDeletingGoal(null)}

                disabled={goalLoading}

                className="flex-1 rounded-xl border border-slate-200 dark:border-gray-800 px-4 py-3 text-sm font-semibold text-slate-600 dark:text-gray-300 transition hover:bg-slate-50 dark:hover:bg-gray-800 disabled:opacity-50"

              >

                Cancel

              </button>

              <button

                onClick={handleDeleteGoal}

                disabled={goalLoading}

                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"

              >

                {goalLoading ? (

                  <Loader2

                    size={17}

                    className="animate-spin"

                  />

                ) : (

                  <Trash2 size={17} />

                )}

                Delete

              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  );

}

export default DashboardContent;
