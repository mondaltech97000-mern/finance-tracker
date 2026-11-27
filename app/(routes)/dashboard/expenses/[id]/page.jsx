
"use client";
import { getCurrencySettings } from "../../settings/actions";
import React, { useEffect, use, useState } from "react";
import { useRouter } from "next/navigation";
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
  const [dialogVisible, setDialogVisible] = useState(false);
  const [closing, setClosing] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Edit budget states
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [editClosing, setEditClosing] = useState(false);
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
    await Promise.all([
      fetchBudgetInfo(),
      fetchExpensesList(),
    ]);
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
    setEditClosing(false);
    setShowEditDialog(true);
    setEditVisible(false);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setEditVisible(true);
      });
    });
  };

  // Close Edit Budget Dialog
  const closeEditDialog = () => {
    if (editing || editClosing) return;

    setEditClosing(true);
    setEditVisible(false);
    setShowEmojiPicker(false);

    setTimeout(() => {
      setShowEditDialog(false);
      setEditClosing(false);
    }, 350);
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

      await updateBudget(
        id,
        editName,
        editAmount,
        editIcon
      );

      toast.success("Budget updated successfully!", {
        description: "Your budget details have been saved.",
      });

      setEditClosing(true);
      setEditVisible(false);

      setTimeout(() => {
        setShowEditDialog(false);
        setEditClosing(false);
      }, 350);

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
    setClosing(false);
    setShowDeleteDialog(true);
    setDialogVisible(false);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setDialogVisible(true);
      });
    });
  };

  // Close Delete Budget Dialog
  const closeDeleteDialog = () => {
    if (deleting || closing) return;

    setClosing(true);
    setDialogVisible(false);

    setTimeout(() => {
      setShowDeleteDialog(false);
      setClosing(false);
      setConfirmed(false);
    }, 500);
  };

  // Delete budget and associated expenses
  const handleDeleteBudget = async () => {
    if (!confirmed || deleting) return;

    try {
      setDeleting(true);

      await deleteBudget(id);

      toast.success("Budget deleted successfully!", {
        description:
          "The budget and all its expenses have been deleted.",
      });

      setClosing(true);
      setDialogVisible(false);

      setTimeout(() => {
        router.replace("/dashboard/budgets");
        router.refresh();
      }, 500);
    } catch (error) {
      console.error("Budget deletion error:", error);

      toast.error("Unable to delete budget", {
        description: error.message || "Please try again.",
      });

      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100 sm:p-6 lg:p-10">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            My Expenses
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage your budget and track your spending.
          </p>
        </div>

        {/* Delete Budget Button */}
        {!loading && budgetInfo && (
          <button
            type="button"
            onClick={openDeleteDialog}
            className="
              group flex items-center gap-2
              rounded-xl border border-red-200
              bg-white px-4 py-2.5
              text-sm font-semibold text-red-600
              shadow-sm
              transition-all duration-300
              hover:-translate-y-0.5 hover:border-red-300
              hover:bg-red-50 hover:shadow-md
              active:translate-y-0 active:scale-95
              dark:border-red-900/60
              dark:bg-slate-900 dark:text-red-400
              dark:hover:border-red-800
              dark:hover:bg-red-950/40
            "
          >
            <Trash2
              size={17}
              className="transition-transform duration-300 group-hover:rotate-[-10deg]"
            />
            Delete Budget
          </button>
        )}
      </div>

      {/* Budget and Add Expense Cards */}
      <div className="mt-7 grid grid-cols-1 items-stretch gap-5 md:grid-cols-2">

        {/* Budget Card */}
        {loading ? (
          <div className="min-h-[220px] rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="animate-pulse space-y-5">
              <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-8 w-40 rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-700" />
              <div className="flex justify-between">
                <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-700" />
              </div>
            </div>
          </div>
        ) : budgetInfo ? (
          <div className="relative h-full min-w-0">

            <BudgetItem budget={budgetInfo} />

            {/* Edit Budget Button */}
            <button
              type="button"
              onClick={openEditDialog}
              title="Edit budget"
              className="
                absolute right-12 top-3 z-10
                flex items-center gap-1.5
                rounded-lg border border-indigo-100
                bg-white/95 px-2.5 py-2
                text-xs font-semibold text-indigo-600
                shadow-sm backdrop-blur-sm
                transition-all duration-300
                hover:-translate-y-0.5 hover:border-indigo-200
                hover:bg-indigo-50 hover:shadow-md
                active:scale-95
                dark:border-indigo-800
                dark:bg-slate-800/95 dark:text-indigo-300
                dark:hover:border-indigo-700
                dark:hover:bg-indigo-950/70
              "
            >
              <Pencil size={14} />
              Edit
            </button>

          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            Budget not found.
          </div>
        )}

        {/* Add Expense */}
        <div className="h-full min-w-0">
          <AddExpanses
            budgetId={id}
            refreshData={refreshData}
          />
        </div>
      </div>

      {/* Expense List */}
      <div className="mt-9">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Latest Expenses
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            View and manage your recent expenses.
          </p>
        </div>

        <ExpenseListTable
          expensesList={expensesList}
          refreshData={refreshData}
          budgetId={id}
        />
      </div>

      {/* EDIT BUDGET DIALOG */}
      {showEditDialog && (
        <div
          onClick={closeEditDialog}
          className={`
            fixed inset-0 z-[120]
            flex items-center justify-center
            bg-slate-950/60 p-4 backdrop-blur-md
            transition-opacity duration-300
            ${editVisible && !editClosing ? "opacity-100" : "opacity-0"}
          `}
        >
          <form
            onSubmit={handleUpdateBudget}
            onClick={(e) => e.stopPropagation()}
            className={`
              relative w-full max-w-md
              rounded-3xl border border-slate-200
              bg-white p-6 text-slate-900 shadow-2xl sm:p-7
              transition-all duration-300
              ease-[cubic-bezier(0.16,1,0.3,1)]
              dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100
              ${
                editVisible && !editClosing
                  ? "translate-y-0 scale-100 opacity-100"
                  : "translate-y-5 scale-95 opacity-0"
              }
            `}
          >
            {/* Dialog Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                  <Wallet size={24} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    Edit Budget
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Update your budget details
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={editing}
                onClick={closeEditDialog}
                className="
                  rounded-full p-2 text-slate-400
                  transition-all duration-300
                  hover:rotate-90 hover:bg-slate-100 hover:text-slate-700
                  dark:hover:bg-slate-800 dark:hover:text-slate-200
                "
              >
                <X size={20} />
              </button>
            </div>

            {/* Emoji Selection */}
            <div className="relative mt-7">
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Budget Icon
              </label>

              <button
                type="button"
                disabled={editing}
                onClick={() => setShowEmojiPicker((prev) => !prev)}
                className="
                  flex w-full items-center gap-3
                  rounded-xl border border-slate-200
                  bg-slate-50/70 p-3
                  transition-all duration-300
                  hover:border-indigo-300 hover:bg-indigo-50/50
                  dark:border-slate-700 dark:bg-slate-800
                  dark:hover:border-indigo-700 dark:hover:bg-indigo-950/40
                "
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-3xl shadow-sm dark:bg-slate-700">
                  {editIcon}
                </span>

                <span className="flex-1 text-left">
                  <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
                    Choose an emoji
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                    Select an icon for your budget
                  </span>
                </span>

                <Smile size={19} className="text-indigo-500 dark:text-indigo-400" />
              </button>

              {showEmojiPicker && (
                <div className="absolute left-0 top-full z-30 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-800">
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
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Budget Name
              </label>

              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Enter budget name"
                maxLength={100}
                required
                disabled={editing}
                className="
                  w-full rounded-xl border border-slate-200
                  bg-slate-50/70 px-4 py-3 text-sm text-slate-800
                  outline-none transition-all duration-300
                  placeholder:text-slate-400
                  focus:border-indigo-400 focus:bg-white
                  focus:ring-4 focus:ring-indigo-100
                  dark:border-slate-700 dark:bg-slate-800
                  dark:text-slate-100 dark:placeholder:text-slate-500
                  dark:focus:border-indigo-500 dark:focus:bg-slate-800
                  dark:focus:ring-indigo-500/20
                "
              />
            </div>

            {/* Budget Amount */}
            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Budget Amount
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-slate-500 dark:text-slate-400">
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
                  className="
                    w-full rounded-xl border border-slate-200
                    bg-slate-50/70 py-3 pl-9 pr-4
                    text-sm text-slate-800 outline-none
                    transition-all duration-300
                    placeholder:text-slate-400
                    focus:border-indigo-400 focus:bg-white
                    focus:ring-4 focus:ring-indigo-100
                    dark:border-slate-700 dark:bg-slate-800
                    dark:text-slate-100 dark:placeholder:text-slate-500
                    dark:focus:border-indigo-500 dark:focus:bg-slate-800
                    dark:focus:ring-indigo-500/20
                  "
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={editing}
                onClick={closeEditDialog}
                className="
                  rounded-xl border border-slate-200
                  px-5 py-3 text-sm font-semibold text-slate-600
                  transition-all duration-300
                  hover:bg-slate-50 active:scale-95
                  disabled:opacity-50
                  dark:border-slate-700 dark:text-slate-300
                  dark:hover:bg-slate-800
                "
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={editing}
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
                  dark:shadow-indigo-950/40
                "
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
        </div>
      )}

      {/* DELETE BUDGET CONFIRMATION DIALOG */}
      {showDeleteDialog && (
        <div
          onClick={closeDeleteDialog}
          className={`
            fixed inset-0 z-[100]
            flex items-center justify-center
            bg-slate-950/60 p-4
            backdrop-blur-md
            transition-opacity duration-500
            ${
              dialogVisible && !closing
                ? "opacity-100"
                : "opacity-0"
            }
          `}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="budget-delete-title"
            onClick={(e) => e.stopPropagation()}
            className={`
              w-full max-w-md
              rounded-3xl border border-slate-200
              bg-white p-6 text-slate-900 shadow-2xl sm:p-7
              transform-gpu
              transition-all duration-500
              ease-[cubic-bezier(0.16,1,0.3,1)]
              dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100
              ${
                dialogVisible && !closing
                  ? "translate-y-0 scale-100 opacity-100"
                  : "translate-y-5 scale-95 opacity-0"
              }
            `}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 ring-1 ring-red-100 dark:bg-red-950/40 dark:ring-red-900">
                <AlertTriangle size={27} className="text-red-600 dark:text-red-400" />
              </div>

              <button
                type="button"
                disabled={deleting}
                onClick={closeDeleteDialog}
                className="
                  rounded-full p-2 text-slate-400
                  transition-all duration-300
                  hover:rotate-90 hover:bg-slate-100
                  hover:text-slate-700
                  dark:hover:bg-slate-800 dark:hover:text-slate-200
                "
              >
                <X size={21} />
              </button>
            </div>

            {/* Message */}
            <div className="mt-5">
              <h2
                id="budget-delete-title"
                className="text-xl font-bold text-slate-900 dark:text-slate-100"
              >
                Delete this budget?
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                You are about to permanently delete this budget
                and every expense associated with it.
                This action cannot be undone.
              </p>
            </div>

            {/* Budget Details */}
            <div className="mt-5 rounded-2xl border border-red-100 bg-red-50/70 p-4 dark:border-red-900/50 dark:bg-red-950/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-red-500 dark:text-red-400">
                    Budget to delete
                  </p>

                  <h3 className="mt-1 font-bold text-slate-800 dark:text-slate-100">
                    {budgetInfo?.name || "Selected Budget"}
                  </h3>
                </div>

                <div className="rounded-xl bg-white p-3 shadow-sm dark:bg-slate-800">
                  <Trash2 size={21} className="text-red-500 dark:text-red-400" />
                </div>
              </div>

              <div className="mt-3 border-t border-red-100 pt-3 dark:border-red-900/50">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Associated expenses:{" "}
                  <span className="font-bold text-red-600 dark:text-red-400">
                    {budgetInfo?.totalItem ?? expensesList.length}
                  </span>
                </p>
              </div>
            </div>

            {/* Confirmation Checkbox */}
            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition-all duration-300 hover:border-red-200 hover:bg-red-50/40 dark:border-slate-700 dark:hover:border-red-900 dark:hover:bg-red-950/20">
              <input
                type="checkbox"
                checked={confirmed}
                disabled={deleting}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-red-600"
              />

              <span className="text-sm leading-5 text-slate-600 dark:text-slate-300">
                I understand that deleting this budget will also
                permanently delete all expenses under this budget.
              </span>
            </label>

            {/* Safety Message */}
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
              <ShieldCheck size={15} />
              <span>Please confirm before continuing.</span>
            </div>

            {/* Buttons */}
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deleting}
                onClick={closeDeleteDialog}
                className="
                  rounded-xl border border-slate-200
                  px-5 py-3 text-sm font-semibold
                  text-slate-600 transition-all duration-300
                  hover:bg-slate-50 active:scale-95
                  disabled:opacity-50
                  dark:border-slate-700 dark:text-slate-300
                  dark:hover:bg-slate-800
                "
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={!confirmed || deleting}
                onClick={handleDeleteBudget}
                className="
                  flex items-center justify-center gap-2
                  rounded-xl bg-red-600
                  px-5 py-3 text-sm font-semibold text-white
                  shadow-lg shadow-red-200/70
                  transition-all duration-300
                  hover:bg-red-700 active:scale-95
                  disabled:cursor-not-allowed
                  disabled:bg-slate-300 disabled:shadow-none
                  dark:shadow-red-950/40
                  dark:disabled:bg-slate-700
                "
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
          </div>
        </div>
      )}
    </div>
  );
}

export default Expensescreen;
