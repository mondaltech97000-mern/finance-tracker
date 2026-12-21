"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, MotionConfig } from "framer-motion";
import {
  Plus,
  Wallet,
  TrendingUp,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Loader2,
  ArrowUpRight,
  CircleDollarSign,
} from "lucide-react";
import { toast } from "sonner";
import { getCurrencySettings } from "../../settings/actions";

import { createIncome, updateIncome, deleteIncome } from "../actions";
import AnimatedNumber from "../../_components/AnimatedNumber";
import ModalShell from "../../_components/ModalShell";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const rise = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

const fieldClass =
  "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-brand focus:ring-4 focus:ring-brand/20 disabled:opacity-60";

const labelClass = "mb-2 block text-sm font-semibold text-foreground";

// Get today's date using India timezone
function getTodayDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year").value;
  const month = parts.find((part) => part.type === "month").value;
  const day = parts.find((part) => part.type === "day").value;

  return `${year}-${month}-${day}`;
}

// Date formatter
function formatDate(date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

// Convert date into input format
function getDateInputValue(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(date));

  const year = parts.find((part) => part.type === "year").value;
  const month = parts.find((part) => part.type === "month").value;
  const day = parts.find((part) => part.type === "day").value;

  return `${year}-${month}-${day}`;
}

export default function IncomeManager({ incomes: initialIncomes = [] }) {
  const router = useRouter();

  const [incomes, setIncomes] = useState(initialIncomes);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);
  const [deletingIncome, setDeletingIncome] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [currency, setCurrency] = useState("INR");

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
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

  const [formData, setFormData] = useState({
    source: "",
    amount: "",
    receivedAt: getTodayDate(),
  });

  useEffect(() => {
    setIncomes(initialIncomes);
  }, [initialIncomes]);

  useEffect(() => {
    let isMounted = true;

    async function loadCurrency() {
      try {
        const result = await getCurrencySettings();

        if (isMounted && result?.success) {
          setCurrency(result.currency || "INR");
        }
      } catch (error) {
        console.error("Income currency loading error:", error);
      }
    }

    loadCurrency();

    return () => {
      isMounted = false;
    };
  }, []);

  const today = getTodayDate();
  const currentMonth = today.slice(0, 7);

  // Calculate total income
  const totalIncome = useMemo(() => {
    return incomes.reduce(
      (total, income) => total + Number(income.amount || 0),
      0
    );
  }, [incomes]);

  // Calculate current month income
  const monthlyIncome = useMemo(() => {
    return incomes.reduce((total, income) => {
      const incomeMonth = getDateInputValue(income.receivedAt).slice(0, 7);

      if (incomeMonth === currentMonth) {
        return total + Number(income.amount || 0);
      }

      return total;
    }, 0);
  }, [incomes, currentMonth]);

  // Sort income records by date
  const sortedIncomes = useMemo(() => {
    return [...incomes].sort(
      (a, b) => new Date(b.receivedAt) - new Date(a.receivedAt)
    );
  }, [incomes]);

  // Open Add Income dialog
  function openAddDialog() {
    setEditingIncome(null);

    setFormData({
      source: "",
      amount: "",
      receivedAt: getTodayDate(),
    });

    setIsDialogOpen(true);
  }

  // Open Edit Income dialog
  function openEditDialog(income) {
    setEditingIncome(income);

    setFormData({
      source: income.source,
      amount: String(income.amount),
      receivedAt: getDateInputValue(income.receivedAt),
    });

    setIsDialogOpen(true);
  }

  // Close dialog
  function closeDialog() {
    if (isSaving) return;

    setIsDialogOpen(false);
  }

  // Handle input changes
  function handleInputChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Create or update income
  async function handleSubmit(event) {
    event.preventDefault();

    if (!formData.source.trim()) {
      toast.error("Please enter an income source.");
      return;
    }

    if (
      !formData.amount ||
      !Number.isFinite(Number(formData.amount)) ||
      Number(formData.amount) <= 0
    ) {
      toast.error("Please enter a valid amount.");
      return;
    }

    if (!formData.receivedAt) {
      toast.error("Please select the received date.");
      return;
    }

    setIsSaving(true);

    try {
      const result = editingIncome
        ? await updateIncome(editingIncome.id, formData)
        : await createIncome(formData);

      if (!result.success) {
        toast.error(result.message || "Something went wrong.");
        return;
      }

      toast.success(result.message);

      setIsDialogOpen(false);

      router.refresh();
    } catch (error) {
      console.error("Income form error:", error);
      toast.error("Unable to save income. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  // Delete income
  async function handleDelete() {
    if (!deletingIncome || isDeleting) return;

    setIsDeleting(true);

    try {
      const result = await deleteIncome(deletingIncome.id);

      if (!result.success) {
        toast.error(result.message || "Unable to delete income.");
        return;
      }

      setIncomes((previous) =>
        previous.filter((income) => income.id !== deletingIncome.id)
      );

      toast.success(result.message);
      setDeletingIncome(null);

      router.refresh();
    } catch (error) {
      console.error("Delete income error:", error);
      toast.error("Unable to delete income. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen space-y-7 overflow-hidden bg-background p-4 pb-10 text-foreground sm:p-6 lg:p-8">
        {/* Soft background glows */}
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-brand/10 blur-[100px]" />
        <div className="pointer-events-none absolute left-1/4 top-1/2 h-72 w-72 rounded-full bg-teal-400/5 blur-[110px]" />

        {/* PAGE HEADER */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-brand-dark dark:text-brand">
              <Wallet size={17} />
              Financial Management
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Income Management
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Track your earnings and manage all your income records.
            </p>
          </div>

          <motion.button
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.95 }}
            onClick={openAddDialog}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-navy shadow-lg shadow-emerald-500/25 transition-colors duration-300 hover:bg-brand-dark hover:text-white"
          >
            <Plus size={19} />
            Add Income
          </motion.button>
        </motion.div>

        {/* SUMMARY CARDS */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="relative grid grid-cols-1 gap-5 sm:grid-cols-2"
        >
          {/* TOTAL INCOME */}
          <motion.div
            variants={rise}
            whileHover={{ y: -5 }}
            className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-emerald-500/10"
          >
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-navy/5 transition-transform duration-500 group-hover:scale-125 dark:bg-white/5" />

            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Income
                </p>

                <h2 className="mt-3 text-2xl font-bold text-foreground">
                  <AnimatedNumber value={totalIncome} format={formatCurrency} />
                </h2>

                <p className="mt-2 text-xs text-muted-foreground">
                  Across all recorded income
                </p>
              </div>

              <div className="rounded-xl bg-navy/5 p-3 text-navy dark:bg-white/10 dark:text-white">
                <CircleDollarSign size={25} />
              </div>
            </div>
          </motion.div>

          {/* MONTHLY INCOME */}
          <motion.div
            variants={rise}
            whileHover={{ y: -5 }}
            className="group relative overflow-hidden rounded-2xl border border-brand/30 bg-card p-6 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-emerald-500/10"
          >
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-brand/10 transition-transform duration-500 group-hover:scale-125" />

            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  This Month
                </p>

                <h2 className="mt-3 text-2xl font-bold text-brand-dark dark:text-brand">
                  <AnimatedNumber
                    value={monthlyIncome}
                    format={formatCurrency}
                  />
                </h2>

                <p className="mt-2 text-xs text-muted-foreground">
                  Income received this month
                </p>
              </div>

              <div className="rounded-xl bg-brand/10 p-3 text-brand-dark dark:text-brand">
                <TrendingUp size={25} />
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* INCOME HISTORY */}
        <motion.div
          variants={rise}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
        >
          <div className="flex flex-col gap-2 border-b border-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Income History
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                All your recorded income transactions.
              </p>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-full bg-brand/10 px-3 py-1.5 text-sm font-medium text-brand-dark dark:text-brand">
              <CalendarDays size={16} />
              {incomes.length} {incomes.length === 1 ? "record" : "records"}
            </div>
          </div>

          {sortedIncomes.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="mb-4 rounded-2xl bg-brand/10 p-5 text-brand-dark dark:text-brand"
              >
                <Wallet size={34} />
              </motion.div>

              <h3 className="text-lg font-semibold text-foreground">
                No income records yet
              </h3>

              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Start tracking your earnings by adding your first income
                record.
              </p>

              <motion.button
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.95 }}
                onClick={openAddDialog}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-navy shadow-md shadow-emerald-500/25 transition-colors hover:bg-brand-dark hover:text-white"
              >
                <Plus size={17} />
                Add Your First Income
              </motion.button>
            </div>
          ) : (
            <>
              {/* PHONE: one card per income record */}
              <ul className="divide-y divide-border md:hidden">
                {sortedIncomes.map((income, index) => (
                  <motion.li
                    key={income.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: Math.min(index, 10) * 0.04,
                    }}
                    className="flex items-center gap-3 px-4 py-4"
                  >
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-dark dark:text-brand">
                      <ArrowUpRight size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-foreground">
                        {income.source}
                      </p>

                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatDate(income.receivedAt)}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <p className="text-sm font-bold text-brand-dark dark:text-brand">
                        + {formatCurrency(income.amount)}
                      </p>

                      <div className="flex gap-1">
                        <button
                          onClick={() => openEditDialog(income)}
                          title="Edit income"
                          aria-label="Edit income"
                          className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition-all active:scale-90 active:bg-brand/10 active:text-brand"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => setDeletingIncome(income)}
                          title="Delete income"
                          aria-label="Delete income"
                          className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition-all active:scale-90 active:bg-expense/10 active:text-expense"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </ul>

              {/* TABLET / DESKTOP: table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[650px] text-left">
                  <thead>
                    <tr className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
                      <th className="px-6 py-4 font-semibold">Income Source</th>

                      <th className="px-6 py-4 font-semibold">
                        Received Date
                      </th>

                      <th className="px-6 py-4 text-right font-semibold">
                        Amount
                      </th>

                      <th className="px-6 py-4 text-center font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {sortedIncomes.map((income, index) => (
                      <motion.tr
                        key={income.id}
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.4,
                          delay: Math.min(index, 10) * 0.04,
                        }}
                        className="group transition-colors duration-200 hover:bg-muted/50"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand-dark transition-transform duration-300 group-hover:scale-110 dark:text-brand">
                              <ArrowUpRight size={20} />
                            </div>

                            <span className="font-semibold text-foreground">
                              {income.source}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm text-muted-foreground">
                          {formatDate(income.receivedAt)}
                        </td>

                        <td className="px-6 py-4 text-right font-bold text-brand-dark dark:text-brand">
                          + {formatCurrency(income.amount)}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => openEditDialog(income)}
                              title="Edit income"
                              className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-brand/10 hover:text-brand active:scale-90"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              onClick={() => setDeletingIncome(income)}
                              title="Delete income"
                              className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-expense/10 hover:text-expense active:scale-90"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </motion.div>

        {/* ADD / EDIT DIALOG */}
        <ModalShell
          open={isDialogOpen}
          onClose={closeDialog}
          label={editingIncome ? "Edit income" : "Add income"}
          z="z-50"
        >
          <div className="mb-6 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand-dark dark:text-brand">
                <Wallet size={23} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {editingIncome ? "Edit Income" : "Add New Income"}
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  {editingIncome
                    ? "Update your income information."
                    : "Enter the details of your new income."}
                </p>
              </div>
            </div>

            <button
              onClick={closeDialog}
              disabled={isSaving}
              className="rounded-full p-2 text-muted-foreground transition-all duration-300 hover:rotate-90 hover:bg-muted hover:text-foreground"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Income Source */}
            <div>
              <label className={labelClass}>Income Source</label>

              <input
                type="text"
                name="source"
                value={formData.source}
                onChange={handleInputChange}
                placeholder="e.g. Salary, Freelancing, Business"
                maxLength={100}
                required
                disabled={isSaving}
                className={fieldClass}
              />
            </div>

            {/* Amount */}
            <div>
              <label className={labelClass}>Amount ({currencySymbol})</label>

              <div className="relative">
                <CircleDollarSign
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                />

                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  required
                  disabled={isSaving}
                  className={`${fieldClass} pl-11`}
                />
              </div>
            </div>

            {/* Received Date */}
            <div>
              <label className={labelClass}>Received Date</label>

              <input
                type="date"
                name="receivedAt"
                value={formData.receivedAt}
                onChange={handleInputChange}
                required
                disabled={isSaving}
                className={`${fieldClass} [color-scheme:light] dark:[color-scheme:dark]`}
              />
            </div>

            {/* Dialog Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={closeDialog}
                disabled={isSaving}
                className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted active:scale-95 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-navy shadow-md shadow-emerald-500/25 transition-all hover:bg-brand-dark hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    {editingIncome ? <Pencil size={17} /> : <Plus size={17} />}
                    {editingIncome ? "Update Income" : "Save Income"}
                  </>
                )}
              </button>
            </div>
          </form>
        </ModalShell>

        {/* DELETE CONFIRMATION */}
        <ModalShell
          open={!!deletingIncome}
          onClose={() => !isDeleting && setDeletingIncome(null)}
          label="Delete income"
          z="z-50"
          maxWidth="max-w-sm"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-expense/10 text-expense">
            <Trash2 size={23} />
          </div>

          <h2 className="text-xl font-bold text-foreground">Delete Income?</h2>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-foreground">
              {deletingIncome?.source}
            </span>
            ? This action cannot be undone.
          </p>

          <div className="mt-6 flex gap-3">
            <button
              onClick={() => setDeletingIncome(null)}
              disabled={isDeleting}
              className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted active:scale-95 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-expense px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-red-500/25 transition-all hover:bg-red-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isDeleting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Deleting...
                </>
              ) : (
                "Yes, Delete"
              )}
            </button>
          </div>
        </ModalShell>
      </div>
    </MotionConfig>
  );
}