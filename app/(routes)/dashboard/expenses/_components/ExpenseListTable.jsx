
"use client";


import React, { useState } from "react";
import {
  Trash2,
  X,
  Loader2,
  Pencil,
  Receipt,
  Save,
  ChevronDown,
  ChevronRight,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteExpense,
  updateExpense,
} from "../[id]/actions";

function ExpenseListTable({
  expensesList = [],
  refreshData,
  budgetId,
}) {
  // Delete states
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [closing, setClosing] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);

  // Edit states
  const [editingExpense, setEditingExpense] = useState(null);
  const [editName, setEditName] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [editClosing, setEditClosing] = useState(false);

  // Expanded expense groups
  const [expandedGroups, setExpandedGroups] = useState({});

  // Group expenses by name
  const groupedExpenses = Object.values(
    expensesList.reduce((groups, expense) => {
      const normalizedName = (expense.name || "")
        .trim()
        .toLowerCase();

      if (!groups[normalizedName]) {
        groups[normalizedName] = {
          key: normalizedName,
          name: expense.name,
          expenses: [],
          totalAmount: 0,
        };
      }

      groups[normalizedName].expenses.push(expense);

      groups[normalizedName].totalAmount += Number(
        expense.amount || 0
      );

      return groups;
    }, {})
  );

  // Expand / collapse group
  const toggleGroup = (groupKey) => {
    setExpandedGroups((previous) => ({
      ...previous,
      [groupKey]: !previous[groupKey],
    }));
  };

  // Format currency
  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Open delete dialog
  const openDialog = (expense) => {
    setSelectedExpense(expense);
    setClosing(false);
    setDialogVisible(false);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setDialogVisible(true);
      });
    });
  };

  // Close delete dialog
  const closeDialog = () => {
    if (deleting || closing) return;

    setClosing(true);
    setDialogVisible(false);

    setTimeout(() => {
      setSelectedExpense(null);
      setClosing(false);
    }, 500);
  };

  // Delete expense
  const handleDelete = async () => {
    if (!selectedExpense || deleting) return;

    try {
      setDeleting(true);

      // Use the selected expense's own budgetId
      const selectedBudgetId = selectedExpense.budgetId ?? budgetId;

      if (!selectedBudgetId) {
        throw new Error("Budget information is missing.");
      }

      await deleteExpense(
        selectedExpense.id,
        selectedBudgetId
      );

      toast.success("Expense deleted successfully!", {
        description: `${selectedExpense.name} has been removed.`,
      });

      setClosing(true);
      setDialogVisible(false);

      setTimeout(() => {
        setSelectedExpense(null);
        setClosing(false);
      }, 500);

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

  // Open edit dialog
  const openEditDialog = (expense) => {
    setEditingExpense(expense);
    setEditName(expense.name || "");
    setEditAmount(String(expense.amount || ""));
    setEditClosing(false);
    setEditVisible(false);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setEditVisible(true);
      });
    });
  };

  // Close edit dialog
  const closeEditDialog = () => {
    if (saving || editClosing) return;

    setEditClosing(true);
    setEditVisible(false);

    setTimeout(() => {
      setEditingExpense(null);
      setEditClosing(false);
    }, 350);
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

      // Use the edited expense's own budgetId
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

      setEditClosing(true);
      setEditVisible(false);

      setTimeout(() => {
        setEditingExpense(null);
        setEditClosing(false);
      }, 350);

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

      {/* Expense Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Table Header */}
        <div className="grid min-w-[600px] grid-cols-4 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
          <h2>Name</h2>
          <h2>Amount</h2>
          <h2>Date / Transactions</h2>
          <h2>Action</h2>
        </div>

        {/* Grouped Expense Records */}
        {groupedExpenses.length > 0 ? (
          groupedExpenses.map((group) => {
            const isExpanded = !!expandedGroups[group.key];

            return (
              <div key={group.key} className="border-t border-slate-100">

                {/* Group Summary */}
                <div
                  className="
                    grid min-w-[600px] grid-cols-4 items-center
                    bg-white p-4 text-sm
                    transition-colors duration-300
                    hover:bg-slate-50/80
                  "
                >
                  {/* Group Name */}
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.key)}
                    className="
                      flex w-fit items-center gap-2
                      text-left font-semibold text-slate-800
                      transition-colors duration-300
                      hover:text-indigo-600
                    "
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      {isExpanded ? (
                        <ChevronDown size={17} />
                      ) : (
                        <ChevronRight size={17} />
                      )}
                    </span>

                    <span>{group.name}</span>
                  </button>

                  {/* Combined Amount */}
                  <h2 className="font-bold text-purple-700">
                    ₹{formatAmount(group.totalAmount)}
                  </h2>

                  {/* Transaction Count */}
                  <div className="flex items-center gap-2 text-slate-500">
                    <Layers size={15} className="text-indigo-500" />

                    <span>
                      {group.expenses.length}{" "}
                      {group.expenses.length === 1
                        ? "transaction"
                        : "transactions"}
                    </span>
                  </div>

                  {/* Expand Button */}
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.key)}
                    className="
                      w-fit rounded-lg px-3 py-2
                      text-xs font-semibold text-indigo-600
                      transition-all duration-300
                      hover:bg-indigo-50
                    "
                  >
                    {isExpanded ? "Collapse" : "View"}
                  </button>
                </div>

                {/* Individual Transactions */}
                {isExpanded && (
                  <div className="min-w-[600px] border-t border-slate-100 bg-slate-50/60">

                    {group.expenses.map((expense) => (
                      <div
                        key={expense.id}
                        className="
                          grid grid-cols-4 items-center
                          border-b border-slate-100
                          p-4 pl-8 text-sm
                          transition-colors duration-300
                          last:border-b-0
                          hover:bg-white
                        "
                      >
                        {/* Expense Name */}
                        <div className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />

                          <h2 className="font-medium text-slate-700">
                            {expense.name}
                          </h2>
                        </div>

                        {/* Individual Amount */}
                        <h2 className="font-semibold text-purple-700">
                          ₹{formatAmount(expense.amount)}
                        </h2>

                        {/* Individual Date */}
                        <h2 className="text-slate-500">
                          {formatDate(expense.createdAt)}
                        </h2>

                        {/* Edit and Delete Actions */}
                        <div className="flex items-center gap-2">

                          <button
                            type="button"
                            title="Edit expense"
                            onClick={() => openEditDialog(expense)}
                            className="
                              group rounded-lg p-2 text-indigo-600
                              transition-all duration-300
                              hover:bg-indigo-50 hover:text-indigo-700
                              hover:shadow-sm active:scale-90
                            "
                          >
                            <Pencil
                              size={17}
                              className="
                                transition-transform duration-300
                                group-hover:rotate-[-8deg]
                                group-hover:scale-110
                              "
                            />
                          </button>

                          <button
                            type="button"
                            title="Delete expense"
                            onClick={() => openDialog(expense)}
                            className="
                              group rounded-lg p-2 text-red-500
                              transition-all duration-300
                              hover:bg-red-50 hover:text-red-700
                              hover:shadow-sm active:scale-90
                            "
                          >
                            <Trash2
                              size={18}
                              className="
                                transition-transform duration-300
                                group-hover:rotate-[-8deg]
                                group-hover:scale-110
                              "
                            />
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
          <div className="p-8 text-center text-slate-500">
            No expenses added yet.
          </div>
        )}
      </div>

      {/* EDIT EXPENSE DIALOG */}
      {editingExpense && (
        <div
          onClick={closeEditDialog}
          className={`
            fixed inset-0 z-[110]
            flex items-center justify-center
            bg-slate-950/50 p-4 backdrop-blur-md
            transition-opacity duration-300
            ${
              editVisible && !editClosing
                ? "opacity-100"
                : "opacity-0"
            }
          `}
        >
          <form
            onSubmit={handleUpdateExpense}
            onClick={(e) => e.stopPropagation()}
            className={`
              w-full max-w-md rounded-3xl
              border border-white/70 bg-white p-6 shadow-2xl sm:p-7
              transition-all duration-300
              ease-[cubic-bezier(0.16,1,0.3,1)]
              ${
                editVisible && !editClosing
                  ? "translate-y-0 scale-100 opacity-100"
                  : "translate-y-5 scale-95 opacity-0"
              }
            `}
          >
            <div className="flex items-start justify-between">

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <Receipt size={23} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Edit Expense
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Update your expense details
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={closeEditDialog}
                className="
                  rounded-full p-2 text-slate-400
                  transition-all duration-300
                  hover:rotate-90 hover:bg-slate-100 hover:text-slate-700
                "
              >
                <X size={20} />
              </button>

            </div>

            <div className="mt-7 space-y-5">

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Expense Name
                </label>

                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Enter expense name"
                  maxLength={100}
                  required
                  disabled={saving}
                  className="
                    w-full rounded-xl border border-slate-200
                    bg-slate-50/70 px-4 py-3 text-sm text-slate-800
                    outline-none transition-all duration-300
                    placeholder:text-slate-400
                    focus:border-indigo-400 focus:bg-white
                    focus:ring-4 focus:ring-indigo-100
                  "
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Expense Amount
                </label>

                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-slate-500">
                    ₹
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
                    className="
                      w-full rounded-xl border border-slate-200
                      bg-slate-50/70 py-3 pl-9 pr-4 text-sm text-slate-800
                      outline-none transition-all duration-300
                      placeholder:text-slate-400
                      focus:border-indigo-400 focus:bg-white
                      focus:ring-4 focus:ring-indigo-100
                    "
                  />
                </div>
              </div>

            </div>

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

              <button
                type="button"
                disabled={saving}
                onClick={closeEditDialog}
                className="
                  rounded-xl border border-slate-200
                  px-5 py-3 text-sm font-semibold text-slate-600
                  transition-all duration-300
                  hover:bg-slate-50 active:scale-95
                  disabled:opacity-50
                "
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="
                  flex items-center justify-center gap-2
                  rounded-xl bg-indigo-600 px-5 py-3
                  text-sm font-semibold text-white
                  shadow-lg shadow-indigo-200/70
                  transition-all duration-300
                  hover:-translate-y-0.5 hover:bg-indigo-700
                  hover:shadow-indigo-300/70
                  active:translate-y-0 active:scale-95
                  disabled:cursor-not-allowed disabled:opacity-60
                "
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
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {selectedExpense && (
        <div
          className={`
            fixed inset-0 z-50
            flex items-center justify-center
            bg-black/40 p-4 backdrop-blur-sm
            transition-opacity duration-500 ease-in-out
            ${
              dialogVisible && !closing
                ? "opacity-100"
                : "opacity-0"
            }
          `}
          onClick={closeDialog}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            onClick={(e) => e.stopPropagation()}
            className={`
              w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl
              transform-gpu transition-all duration-500
              ease-[cubic-bezier(0.16,1,0.3,1)]
              ${
                dialogVisible && !closing
                  ? "translate-y-0 scale-100 opacity-100"
                  : "translate-y-4 scale-95 opacity-0"
              }
            `}
          >
            <div className="flex items-center justify-between">

              <div className="flex items-center gap-3">
                <div className="rounded-full bg-red-50 p-3">
                  <Trash2 className="text-red-600" size={22} />
                </div>

                <h2
                  id="delete-title"
                  className="text-xl font-bold text-slate-800"
                >
                  Delete Expense
                </h2>
              </div>

              <button
                type="button"
                disabled={deleting}
                onClick={closeDialog}
                className="
                  rounded-full p-2 text-slate-400
                  transition-all duration-300
                  hover:rotate-90 hover:bg-slate-100 hover:text-slate-700
                "
              >
                <X size={20} />
              </button>

            </div>

            <div className="mt-5">
              <p className="text-sm leading-relaxed text-slate-600">
                Are you sure you want to delete this expense?
                This action cannot be undone.
              </p>

              <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-800">
                  {selectedExpense.name}
                </h3>

                <p className="mt-1 font-bold text-purple-700">
                  ₹{formatAmount(selectedExpense.amount)}
                </p>
              </div>

              <p className="mt-3 text-xs text-red-500">
                The selected expense will be permanently deleted.
              </p>
            </div>

            <div className="mt-7 flex justify-end gap-3">

              <button
                type="button"
                disabled={deleting}
                onClick={closeDialog}
                className="
                  rounded-xl border border-slate-200
                  px-5 py-2.5 text-sm font-medium text-slate-600
                  transition-all duration-300
                  hover:-translate-y-0.5 hover:bg-slate-100
                  active:scale-95 disabled:opacity-50
                "
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="
                  flex items-center gap-2 rounded-xl
                  bg-red-600 px-5 py-2.5
                  text-sm font-medium text-white
                  shadow-sm shadow-red-200
                  transition-all duration-300
                  hover:-translate-y-0.5 hover:bg-red-700
                  hover:shadow-lg hover:shadow-red-200
                  active:scale-95
                  disabled:cursor-not-allowed disabled:opacity-60
                "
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
          </div>
        </div>
      )}

    </div>
  );
}

export default ExpenseListTable;
