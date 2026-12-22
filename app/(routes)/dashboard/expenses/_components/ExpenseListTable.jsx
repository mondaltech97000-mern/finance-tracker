"use client";

import React, { useEffect, useState } from "react";
import { Trash2, X, Loader2, Pencil, ChevronRight } from "lucide-react";
import { toast } from "sonner";

import { deleteExpense, updateExpense } from "../[id]/actions";

import { getCurrencySettings } from "../../settings/actions";
import ModalShell from "../../_components/ModalShell";

const fieldClass =
  "w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-brand disabled:opacity-60";

const labelClass = "mb-2 block text-sm font-semibold text-foreground";

function ExpenseListTable({ expensesList = [], refreshData, budgetId }) {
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

  const formatAmount = (amount) => {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }).format(Number(amount) || 0);
    } catch (error) {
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

  // Delete state
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Edit state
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

  const toggleGroup = (groupKey) => {
    setExpandedGroups((previous) => ({
      ...previous,
      [groupKey]: !previous[groupKey],
    }));
  };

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

  // Delete
  const openDialog = (expense) => setSelectedExpense(expense);

  const closeDialog = () => {
    if (deleting) return;
    setSelectedExpense(null);
  };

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

  // Edit
  const openEditDialog = (expense) => {
    setEditingExpense(expense);
    setEditName(expense.name || "");
    setEditAmount(String(expense.amount || ""));
  };

  const closeEditDialog = () => {
    if (saving) return;
    setEditingExpense(null);
  };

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
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        {groupedExpenses.length > 0 ? (
          groupedExpenses.map((group) => {
            const isExpanded = !!expandedGroups[group.key];

            return (
              <div
                key={group.key}
                className="border-t border-border first:border-t-0"
              >
                {/* Group row */}
                <button
                  type="button"
                  onClick={() => toggleGroup(group.key)}
                  aria-expanded={isExpanded}
                  className="flex w-full items-center gap-3 p-4 text-left hover:bg-muted/50"
                >
                  <ChevronRight
                    size={18}
                    className={`shrink-0 text-muted-foreground transition-transform ${
                      isExpanded ? "rotate-90" : ""
                    }`}
                  />

                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-foreground">
                      {group.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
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

                {/* Individual transactions */}
                {isExpanded && (
                  <div className="border-t border-border bg-muted/40">
                    {group.expenses.map((expense) => (
                      <div
                        key={expense.id}
                        className="flex items-center gap-3 border-b border-border py-3 pl-11 pr-3 last:border-b-0"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-foreground">
                            {expense.name}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {formatDate(expense.createdAt)}
                          </p>
                        </div>

                        <p className="shrink-0 text-sm font-semibold text-expense">
                          {formatAmount(expense.amount)}
                        </p>

                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            title="Edit expense"
                            aria-label="Edit expense"
                            onClick={() => openEditDialog(expense)}
                            className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            title="Delete expense"
                            aria-label="Delete expense"
                            onClick={() => openDialog(expense)}
                            className="rounded-lg p-2 text-expense hover:bg-expense/10"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="p-10 text-center">
            <p className="font-semibold text-foreground">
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
            <div>
              <h2 className="text-xl font-bold text-foreground">
                Edit Expense
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Update your expense details
              </p>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={closeEditDialog}
              className="rounded-full p-2 text-muted-foreground hover:bg-muted disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mt-6 space-y-5">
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
              className="rounded-lg border border-border px-5 py-3 text-sm font-semibold text-muted-foreground hover:bg-muted disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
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
          <h2 className="text-xl font-bold text-foreground">Delete Expense</h2>

          <button
            type="button"
            disabled={deleting}
            onClick={closeDialog}
            className="rounded-full p-2 text-muted-foreground hover:bg-muted"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-5">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Are you sure you want to delete this expense? This action cannot be
            undone.
          </p>

          <div className="mt-4 rounded-lg border border-border bg-muted/50 p-4">
            <h3 className="font-semibold text-foreground">
              {selectedExpense?.name}
            </h3>

            <p className="mt-1 font-bold text-expense">
              {formatAmount(selectedExpense?.amount)}
            </p>
          </div>
        </div>

        <div className="mt-7 flex justify-end gap-3">
          <button
            type="button"
            disabled={deleting}
            onClick={closeDialog}
            className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="flex items-center gap-2 rounded-lg bg-expense px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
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