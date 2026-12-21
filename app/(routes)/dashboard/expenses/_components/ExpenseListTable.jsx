"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Trash2,
  X,
  Loader2,
  Pencil,
  Receipt,
  Save,
  ChevronRight,
  Layers,
} from "lucide-react";
import { toast } from "sonner";

import { deleteExpense, updateExpense } from "../[id]/actions";

import { getCurrencySettings } from "../../settings/actions";
import ModalShell from "../../_components/ModalShell";

const fieldClass =
  "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all duration-300 placeholder:text-muted-foreground focus:border-brand focus:ring-4 focus:ring-brand/20 disabled:opacity-60";

const labelClass = "mb-2 block text-sm font-semibold text-foreground";

function ExpenseListTable({ expensesList = [], refreshData, budgetId }) {
  // Currency settings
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

  // Format currency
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

  const currencySymbol =
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value || currency;

  // Delete states
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Edit states
  const [editingExpense, setEditingExpense] = useState(null);
  const [editName, setEditName] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [saving, setSaving] = useState(false);

  // Expanded groups
  const [expandedGroups, setExpandedGroups] = useState({});

  // Group expenses by name
  const groupedExpenses = Object.values(
    expensesList.reduce((groups, expense) => {
      const normalizedName = (expense.name || "").trim().toLowerCase();

      if (!groups[normalizedName]) {
        groups[normalizedName] = {
          key: normalizedName,
          name: expense.name,
          expenses: [],
          totalAmount: 0,
        };
      }

      groups[normalizedName].expenses.push(expense);

      groups[normalizedName].totalAmount += Number(expense.amount || 0);

      return groups;
    }, {})
  );

  // Expand / collapse
  const toggleGroup = (groupKey) => {
    setExpandedGroups((previous) => ({
      ...previous,
      [groupKey]: !previous[groupKey],
    }));
  };

  // Date format
  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) return "-";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Open / close delete dialog
  const openDialog = (expense) => {
    setSelectedExpense(expense);
  };

  const closeDialog = () => {
    if (deleting) return;

    setSelectedExpense(null);
  };

  // Delete expense
  const handleDelete = async () => {
    if (!selectedExpense || deleting) return;

    try {
      setDeleting(true);

      const selectedBudgetId = selectedExpense.budgetId ?? budgetId;

      if (!selectedBudgetId) {
        throw new Error("Budget information is missing.");
      }

      await deleteExpense(selectedExpense.id, selectedBudgetId);

      toast.success("Expense deleted successfully!", {
        description: `${selectedExpense.name} has been removed.`,
      });

      setSelectedExpense(null);

      if (refreshData) {
        await refreshData();
      }
    } catch (error) {
      console.error("Delete Error:", error);

      toast.error("Failed to delete expense", {
        description: error.message || "Please try again.",
      });
    } finally {
      setDeleting(false);
    }
  };

  // Open / close edit dialog
  const openEditDialog = (expense) => {
    setEditingExpense(expense);
    setEditName(expense.name || "");
    setEditAmount(String(expense.amount || ""));
  };

  const closeEditDialog = () => {
    if (saving) return;

    setEditingExpense(null);
  };

  // Update expense
  const handleUpdateExpense = async (e) => {
    e.preventDefault();

    if (!editingExpense || saving) return;

    if (!editName.trim()) {
      toast.error("Expense name is required");
      return;
    }

    if (
      !editAmount ||
      !Number.isFinite(Number(editAmount)) ||
      Number(editAmount) <= 0
    ) {
      toast.error("Enter a valid expense amount");
      return;
    }

    try {
      setSaving(true);

      const selectedBudgetId = editingExpense.budgetId ?? budgetId;

      if (!selectedBudgetId) {
        throw new Error("Budget information is missing.");
      }

      await updateExpense(
        editingExpense.id,
        selectedBudgetId,
        editName.trim(),
        editAmount
      );

      toast.success("Expense updated successfully!", {
        description: "Your changes have been saved.",
      });

      setEditingExpense(null);

      if (refreshData) {
        await refreshData();
      }
    } catch (error) {
      console.error("Update Expense Error:", error);

      toast.error("Failed to update expense", {
        description: error.message || "Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-4">
      {/* EXPENSE TABLE */}
      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
        {/* TABLE HEADER (tablet / desktop only) */}
        <div className="hidden min-w-[600px] grid-cols-4 bg-muted/60 p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground md:grid">
          <h2>Name</h2>
          <h2>Amount</h2>
          <h2>Date / Transactions</h2>
          <h2>Action</h2>
        </div>

        {/* GROUPED EXPENSE RECORDS */}
        {groupedExpenses.length > 0 ? (
          groupedExpenses.map((group, groupIndex) => {
            const isExpanded = !!expandedGroups[group.key];

            return (
              <motion.div
                key={group.key}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: Math.min(groupIndex, 10) * 0.04,
                }}
                className="border-t border-border first:border-t-0 md:first:border-t"
              >
                {/* GROUP SUMMARY: PHONE */}
                <button
                  type="button"
                  onClick={() => toggleGroup(group.key)}
                  aria-expanded={isExpanded}
                  className="flex w-full items-center gap-3 bg-card p-4 text-left transition-colors duration-300 active:bg-muted/60 md:hidden"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand-dark dark:text-brand">
                    <motion.span
                      animate={{ rotate: isExpanded ? 90 : 0 }}
                      transition={{ duration: 0.25 }}
                      className="flex"
                    >
                      <ChevronRight size={18} />
                    </motion.span>
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-foreground">
                      {group.name}
                    </span>

                    <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Layers size={13} className="text-brand" />
                      {group.expenses.length}{" "}
                      {group.expenses.length === 1
                        ? "transaction"
                        : "transactions"}
                    </span>
                  </span>

                  <span className="shrink-0 text-sm font-bold text-expense">
                    {formatAmount(group.totalAmount)}
                  </span>
                </button>

                {/* GROUP SUMMARY: TABLET / DESKTOP */}
                <div className="hidden min-w-[600px] grid-cols-4 items-center bg-card p-4 text-sm transition-colors duration-300 hover:bg-muted/50 md:grid">
                  {/* GROUP NAME */}
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.key)}
                    className="flex w-fit items-center gap-2 text-left font-semibold text-foreground transition-colors duration-300 hover:text-brand"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/10 text-brand-dark dark:text-brand">
                      <motion.span
                        animate={{ rotate: isExpanded ? 90 : 0 }}
                        transition={{ duration: 0.25 }}
                        className="flex"
                      >
                        <ChevronRight size={17} />
                      </motion.span>
                    </span>

                    <span>{group.name}</span>
                  </button>

                  {/* COMBINED AMOUNT */}
                  <h2 className="font-bold text-expense">
                    {formatAmount(group.totalAmount)}
                  </h2>

                  {/* TRANSACTION COUNT */}
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Layers size={15} className="text-brand" />

                    <span>
                      {group.expenses.length}{" "}
                      {group.expenses.length === 1
                        ? "transaction"
                        : "transactions"}
                    </span>
                  </div>

                  {/* EXPAND BUTTON */}
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.key)}
                    className="w-fit rounded-lg px-3 py-2 text-xs font-semibold text-brand-dark transition-all duration-300 hover:bg-brand/10 dark:text-brand"
                  >
                    {isExpanded ? "Collapse" : "View"}
                  </button>
                </div>

                {/* INDIVIDUAL TRANSACTIONS */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      key="rows"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-border bg-muted/40 md:min-w-[600px]">
                        {group.expenses.map((expense, index) => (
                          <motion.div
                            key={expense.id}
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.3,
                              delay: Math.min(index, 8) * 0.04,
                            }}
                            className="border-b border-border transition-colors duration-300 last:border-b-0 hover:bg-card"
                          >
                            {/* PHONE ROW */}
                            <div className="flex items-center gap-3 py-3 pl-6 pr-3 md:hidden">
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-foreground">
                                  {expense.name}
                                </p>

                                <p className="mt-0.5 text-xs text-muted-foreground">
                                  <span className="font-semibold text-expense">
                                    {formatAmount(expense.amount)}
                                  </span>{" "}
                                  · {formatDate(expense.createdAt)}
                                </p>
                              </div>

                              <div className="flex shrink-0 gap-1">
                                <button
                                  type="button"
                                  title="Edit expense"
                                  aria-label="Edit expense"
                                  onClick={() => openEditDialog(expense)}
                                  className="grid h-10 w-10 place-items-center rounded-lg text-brand-dark transition-all active:scale-90 active:bg-brand/10 dark:text-brand"
                                >
                                  <Pencil size={17} />
                                </button>

                                <button
                                  type="button"
                                  title="Delete expense"
                                  aria-label="Delete expense"
                                  onClick={() => openDialog(expense)}
                                  className="grid h-10 w-10 place-items-center rounded-lg text-expense transition-all active:scale-90 active:bg-expense/10"
                                >
                                  <Trash2 size={17} />
                                </button>
                              </div>
                            </div>

                            {/* TABLET / DESKTOP ROW */}
                            <div className="hidden grid-cols-4 items-center p-4 pl-8 text-sm md:grid">
                              {/* EXPENSE NAME */}
                              <div className="flex items-center gap-2">
                                <span className="h-1.5 w-1.5 rounded-full bg-brand" />

                                <h2 className="font-medium text-foreground">
                                  {expense.name}
                                </h2>
                              </div>

                              {/* INDIVIDUAL AMOUNT */}
                              <h2 className="font-semibold text-expense">
                                {formatAmount(expense.amount)}
                              </h2>

                              {/* INDIVIDUAL DATE */}
                              <h2 className="text-muted-foreground">
                                {formatDate(expense.createdAt)}
                              </h2>

                              {/* EDIT AND DELETE ACTIONS */}
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  title="Edit expense"
                                  onClick={() => openEditDialog(expense)}
                                  className="group rounded-lg p-2 text-brand-dark transition-all duration-300 hover:bg-brand/10 active:scale-90 dark:text-brand"
                                >
                                  <Pencil
                                    size={17}
                                    className="transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110"
                                  />
                                </button>

                                <button
                                  type="button"
                                  title="Delete expense"
                                  onClick={() => openDialog(expense)}
                                  className="group rounded-lg p-2 text-expense transition-all duration-300 hover:bg-expense/10 active:scale-90"
                                >
                                  <Trash2
                                    size={18}
                                    className="transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110"
                                  />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })
        ) : (
          <div className="flex flex-col items-center p-10 text-center">
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand-dark dark:text-brand"
            >
              <Receipt size={26} />
            </motion.div>

            <p className="mt-4 font-semibold text-foreground">
              No expenses added yet
            </p>

            <p className="mt-1 text-sm text-muted-foreground">
              Your expenses will show up here.
            </p>
          </div>
        )}
      </div>

      {/* EDIT EXPENSE DIALOG */}
      <ModalShell
        open={!!editingExpense}
        onClose={closeEditDialog}
        label="Edit expense"
        z="z-[110]"
      >
        <form onSubmit={handleUpdateExpense}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand-dark dark:text-brand">
                <Receipt size={23} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Edit Expense
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  Update your expense details
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={closeEditDialog}
              className="rounded-full p-2 text-muted-foreground transition-all duration-300 hover:rotate-90 hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mt-7 space-y-5">
            <div>
              <label className={labelClass}>Expense Name</label>

              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Enter expense name"
                maxLength={100}
                required
                disabled={saving}
                className={fieldClass}
              />
            </div>

            <div>
              <label className={labelClass}>Expense Amount</label>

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
                  placeholder="Enter amount"
                  required
                  disabled={saving}
                  className={`${fieldClass} pl-12`}
                />
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={saving}
              onClick={closeEditDialog}
              className="rounded-xl border border-border px-5 py-3 text-sm font-semibold text-muted-foreground transition-all duration-300 hover:bg-muted active:scale-95 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-navy shadow-lg shadow-emerald-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-dark hover:text-white active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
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

      {/* DELETE CONFIRMATION DIALOG */}
      <ModalShell
        open={!!selectedExpense}
        onClose={closeDialog}
        label="Delete expense"
        z="z-50"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-expense/10 p-3">
              <Trash2 className="text-expense" size={22} />
            </div>

            <h2 className="text-xl font-bold text-foreground">
              Delete Expense
            </h2>
          </div>

          <button
            type="button"
            disabled={deleting}
            onClick={closeDialog}
            className="rounded-full p-2 text-muted-foreground transition-all duration-300 hover:rotate-90 hover:bg-muted hover:text-foreground"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-5">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Are you sure you want to delete this expense? This action cannot be
            undone.
          </p>

          <div className="mt-4 rounded-xl border border-border bg-muted/50 p-4">
            <h3 className="font-semibold text-foreground">
              {selectedExpense?.name}
            </h3>

            <p className="mt-1 font-bold text-expense">
              {formatAmount(selectedExpense?.amount)}
            </p>
          </div>

          <p className="mt-3 text-xs text-expense">
            The selected expense will be permanently deleted.
          </p>
        </div>

        <div className="mt-7 flex justify-end gap-3">
          <button
            type="button"
            disabled={deleting}
            onClick={closeDialog}
            className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium text-muted-foreground transition-all duration-300 hover:bg-muted active:scale-95 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="flex items-center gap-2 rounded-xl bg-expense px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-red-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-red-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={16} />
                Delete
              </>
            )}
          </button>
        </div>
      </ModalShell>
    </div>
  );
}

export default ExpenseListTable;