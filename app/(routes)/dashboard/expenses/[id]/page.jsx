"use client";

import { getCurrencySettings } from "../../settings/actions";
import React, { useEffect, use, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, MotionConfig } from "framer-motion";
import {
  Trash2,
  X,
  Loader2,
  AlertTriangle,
  ShieldCheck,
  Pencil,
  Wallet,
  Save,
  Smile,
} from "lucide-react";
import { toast } from "sonner";
import EmojiPicker from "emoji-picker-react";

import {
  getBudgetInfo,
  getExpensesList,
  deleteBudget,
  updateBudget,
} from "./actions";

import BudgetItem from "../../budgets/components/BudgetItem";
import AddExpanses from "../_components/AddExpanses";
import ExpenseListTable from "../_components/ExpenseListTable";
import ModalShell from "../../_components/ModalShell";

const fieldClass =
  "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all duration-300 placeholder:text-muted-foreground focus:border-brand focus:ring-4 focus:ring-brand/20 disabled:opacity-60";

const labelClass = "mb-2 block text-sm font-semibold text-foreground";

function Expensescreen({ params }) {
  const { id } = use(params);
  const router = useRouter();

  const [budgetInfo, setBudgetInfo] = useState(null);
  const [expensesList, setExpensesList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Currency Settings
  const [currency, setCurrency] = useState("INR");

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

  const currencySymbol =
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value || currency;

  // Delete budget dialog states
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Edit budget states
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editing, setEditing] = useState(false);

  const [editName, setEditName] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editIcon, setEditIcon] = useState("😊");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // Fetch budget information
  const fetchBudgetInfo = async () => {
    try {
      const result = await getBudgetInfo(id);
      setBudgetInfo(result?.[0] || null);
    } catch (error) {
      console.error("Error fetching budget:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch expenses list
  const fetchExpensesList = async () => {
    try {
      const result = await getExpensesList(id);
      setExpensesList(result || []);
    } catch (error) {
      console.error("Error fetching expenses:", error);
    }
  };

  // Refresh without showing skeleton
  const refreshData = async () => {
    await Promise.all([fetchBudgetInfo(), fetchExpensesList()]);
  };

  // Initial page loading
  useEffect(() => {
    if (id) {
      refreshData();
    }
  }, [id]);

  // Open Edit Budget Dialog
  const openEditDialog = () => {
    if (!budgetInfo) return;

    setEditName(budgetInfo.name || "");
    setEditAmount(String(budgetInfo.amount || ""));
    setEditIcon(budgetInfo.icon || "😊");
    setShowEmojiPicker(false);
    setShowEditDialog(true);
  };

  // Close Edit Budget Dialog
  const closeEditDialog = () => {
    if (editing) return;

    setShowEditDialog(false);
    setShowEmojiPicker(false);
  };

  // Update Budget
  const handleUpdateBudget = async (e) => {
    e.preventDefault();

    if (editing) return;

    if (!editName.trim()) {
      toast.error("Budget name is required");
      return;
    }

    if (
      !editAmount ||
      !Number.isFinite(Number(editAmount)) ||
      Number(editAmount) <= 0
    ) {
      toast.error("Enter a valid budget amount");
      return;
    }

    try {
      setEditing(true);

      await updateBudget(id, editName, editAmount, editIcon);

      toast.success("Budget updated successfully!", {
        description: "Your budget details have been saved.",
      });

      setShowEditDialog(false);
      setShowEmojiPicker(false);

      await refreshData();
    } catch (error) {
      console.error("Budget update error:", error);

      toast.error("Unable to update budget", {
        description: error.message || "Please try again.",
      });
    } finally {
      setEditing(false);
    }
  };

  // Open Delete Budget Dialog
  const openDeleteDialog = () => {
    setConfirmed(false);
    setShowDeleteDialog(true);
  };

  // Close Delete Budget Dialog
  const closeDeleteDialog = () => {
    if (deleting) return;

    setShowDeleteDialog(false);
  };

  // Delete budget and associated expenses
  const handleDeleteBudget = async () => {
    if (!confirmed || deleting) return;

    try {
      setDeleting(true);

      await deleteBudget(id);

      toast.success("Budget deleted successfully!", {
        description: "The budget and all its expenses have been deleted.",
      });

      setShowDeleteDialog(false);

      setTimeout(() => {
        router.replace("/dashboard/budgets");
        router.refresh();
      }, 300);
    } catch (error) {
      console.error("Budget deletion error:", error);

      toast.error("Unable to delete budget", {
        description: error.message || "Please try again.",
      });

      setDeleting(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-hidden bg-background p-4 text-foreground sm:p-6 lg:p-10">
        {/* Soft background glows */}
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-brand/10 blur-[100px]" />
        <div className="pointer-events-none absolute left-1/4 top-1/2 h-72 w-72 rounded-full bg-teal-400/5 blur-[110px]" />

        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              My Expenses
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Manage your budget and track your spending.
            </p>
          </div>

          {/* Delete Budget Button */}
          {!loading && budgetInfo && (
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={openDeleteDialog}
              className="group flex items-center gap-2 rounded-xl border border-expense/30 bg-card px-4 py-2.5 text-sm font-semibold text-expense shadow-sm transition-colors duration-300 hover:border-expense/60 hover:bg-expense/10"
            >
              <Trash2
                size={17}
                className="transition-transform duration-300 group-hover:rotate-[-10deg]"
              />
              Delete Budget
            </motion.button>
          )}
        </motion.div>

        {/* Budget and Add Expense Cards */}
        <div className="relative mt-7 grid grid-cols-1 items-stretch gap-5 md:grid-cols-2">
          {/* Budget Card */}
          {loading ? (
            <div className="min-h-[220px] rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="animate-pulse space-y-5">
                <div className="h-4 w-32 rounded bg-muted" />
                <div className="h-8 w-40 rounded bg-muted" />
                <div className="h-3 w-full rounded-full bg-muted" />
                <div className="flex justify-between">
                  <div className="h-4 w-24 rounded bg-muted" />
                  <div className="h-4 w-24 rounded bg-muted" />
                </div>
              </div>
            </div>
          ) : budgetInfo ? (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-full min-w-0"
            >
              <BudgetItem budget={budgetInfo} currency={currency} />

              {/* Edit Budget Button */}
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.93 }}
                onClick={openEditDialog}
                title="Edit budget"
                className="absolute right-12 top-3 z-10 flex items-center gap-1.5 rounded-lg border border-brand/30 bg-card/95 px-2.5 py-2 text-xs font-semibold text-brand-dark shadow-sm backdrop-blur-sm transition-colors duration-300 hover:border-brand hover:bg-brand/10 dark:text-brand"
              >
                <Pencil size={14} />
                Edit
              </motion.button>
            </motion.div>
          ) : (
            <div className="rounded-xl border border-border bg-card p-6 text-muted-foreground">
              Budget not found.
            </div>
          )}

          {/* Add Expense */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="h-full min-w-0"
          >
            <AddExpanses budgetId={id} refreshData={refreshData} />
          </motion.div>
        </div>

        {/* Expense List */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-9"
        >
          <div className="mb-4">
            <h2 className="text-xl font-bold text-foreground">
              Latest Expenses
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              View and manage your recent expenses.
            </p>
          </div>

          <ExpenseListTable
            expensesList={expensesList}
            refreshData={refreshData}
            budgetId={id}
          />
        </motion.div>

        {/* EDIT BUDGET DIALOG */}
        <ModalShell
          open={showEditDialog}
          onClose={closeEditDialog}
          label="Edit budget"
          z="z-[120]"
        >
          <form onSubmit={handleUpdateBudget}>
            {/* Dialog Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand-dark dark:text-brand">
                  <Wallet size={24} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    Edit Budget
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Update your budget details
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={editing}
                onClick={closeEditDialog}
                className="rounded-full p-2 text-muted-foreground transition-all duration-300 hover:rotate-90 hover:bg-muted hover:text-foreground"
              >
                <X size={20} />
              </button>
            </div>

            {/* Emoji Selection */}
            <div className="relative mt-7">
              <label className={labelClass}>Budget Icon</label>

              <button
                type="button"
                disabled={editing}
                onClick={() => setShowEmojiPicker((prev) => !prev)}
                className="flex w-full items-center gap-3 rounded-xl border border-border bg-background p-3 transition-all duration-300 hover:border-brand hover:bg-brand/5"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-card text-3xl shadow-sm">
                  {editIcon}
                </span>

                <span className="flex-1 text-left">
                  <span className="block text-sm font-semibold text-foreground">
                    Choose an emoji
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    Select an icon for your budget
                  </span>
                </span>

                <Smile size={19} className="text-brand" />
              </button>

              {showEmojiPicker && (
                <div className="absolute left-0 top-full z-30 mt-2 w-full overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
                  <EmojiPicker
                    onEmojiClick={(emojiData) => {
                      setEditIcon(emojiData.emoji);
                      setShowEmojiPicker(false);
                    }}
                    width="100%"
                    height={350}
                    previewConfig={{ showPreview: false }}
                    theme="auto"
                  />
                </div>
              )}
            </div>

            {/* Budget Name */}
            <div className="mt-5">
              <label className={labelClass}>Budget Name</label>

              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Enter budget name"
                maxLength={100}
                required
                disabled={editing}
                className={fieldClass}
              />
            </div>

            {/* Budget Amount */}
            <div className="mt-5">
              <label className={labelClass}>Budget Amount</label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-muted-foreground">
                  {currencySymbol}
                </span>

                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  placeholder="Enter budget amount"
                  required
                  disabled={editing}
                  className={`${fieldClass} pl-10`}
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={editing}
                onClick={closeEditDialog}
                className="rounded-xl border border-border px-5 py-3 text-sm font-semibold text-muted-foreground transition-all duration-300 hover:bg-muted active:scale-95 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={editing}
                className="flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-navy shadow-lg shadow-emerald-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-dark hover:text-white active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {editing ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </ModalShell>

        {/* DELETE BUDGET CONFIRMATION DIALOG */}
        <ModalShell
          open={showDeleteDialog}
          onClose={closeDeleteDialog}
          label="Delete budget"
          z="z-[100]"
        >
          {/* Modal Header */}
          <div className="flex items-start justify-between">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-expense/10 ring-1 ring-expense/20">
              <AlertTriangle size={27} className="text-expense" />
            </div>

            <button
              type="button"
              disabled={deleting}
              onClick={closeDeleteDialog}
              className="rounded-full p-2 text-muted-foreground transition-all duration-300 hover:rotate-90 hover:bg-muted hover:text-foreground"
            >
              <X size={21} />
            </button>
          </div>

          {/* Message */}
          <div className="mt-5">
            <h2 className="text-xl font-bold text-foreground">
              Delete this budget?
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              You are about to permanently delete this budget and every
              expense associated with it. This action cannot be undone.
            </p>
          </div>

          {/* Budget Details */}
          <div className="mt-5 rounded-2xl border border-expense/20 bg-expense/5 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-expense">
                  Budget to delete
                </p>

                <h3 className="mt-1 font-bold text-foreground">
                  {budgetInfo?.name || "Selected Budget"}
                </h3>
              </div>

              <div className="rounded-xl bg-card p-3 shadow-sm">
                <Trash2 size={21} className="text-expense" />
              </div>
            </div>

            <div className="mt-3 border-t border-expense/20 pt-3">
              <p className="text-sm text-muted-foreground">
                Associated expenses:{" "}
                <span className="font-bold text-expense">
                  {budgetInfo?.totalItem ?? expensesList.length}
                </span>
              </p>
            </div>
          </div>

          {/* Confirmation Checkbox */}
          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 transition-all duration-300 hover:border-expense/40 hover:bg-expense/5">
            <input
              type="checkbox"
              checked={confirmed}
              disabled={deleting}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-red-600"
            />

            <span className="text-sm leading-5 text-muted-foreground">
              I understand that deleting this budget will also permanently
              delete all expenses under this budget.
            </span>
          </label>

          {/* Safety Message */}
          <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck size={15} />
            <span>Please confirm before continuing.</span>
          </div>

          {/* Buttons */}
          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={deleting}
              onClick={closeDeleteDialog}
              className="rounded-xl border border-border px-5 py-3 text-sm font-semibold text-muted-foreground transition-all duration-300 hover:bg-muted active:scale-95 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={!confirmed || deleting}
              onClick={handleDeleteBudget}
              className="flex items-center justify-center gap-2 rounded-xl bg-expense px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-red-500/25 transition-all duration-300 hover:bg-red-600 active:scale-95 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none"
            >
              {deleting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 size={17} />
                  Delete Budget
                </>
              )}
            </button>
          </div>
        </ModalShell>
      </div>
    </MotionConfig>
  );
}

export default Expensescreen;