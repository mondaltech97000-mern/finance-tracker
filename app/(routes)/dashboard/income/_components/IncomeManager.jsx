
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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

import {
  createIncome,
  updateIncome,
  deleteIncome,
} from "../actions";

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
    setEditingIncome(null);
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
      setEditingIncome(null);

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
    <div className="min-h-screen space-y-7 bg-slate-50/60 pb-10 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">

      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
            <Wallet size={17} />
            Financial Management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-slate-100 sm:text-3xl">
            Income Management
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
            Track your earnings and manage all your income records.
          </p>
        </div>

        <button
          onClick={openAddDialog}
          className="
            inline-flex items-center justify-center gap-2
            rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600
            px-5 py-3 text-sm font-semibold text-white
            shadow-lg shadow-indigo-200
            transition-all duration-300
            hover:-translate-y-1 hover:shadow-xl
            active:scale-95
            dark:shadow-indigo-950/40
          "
        >
          <Plus size={19} />
          Add Income
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

        {/* TOTAL INCOME */}
        <div className="
          group relative overflow-hidden rounded-2xl
          border border-indigo-100 bg-white p-6 shadow-sm
          transition-all duration-300 hover:-translate-y-1 hover:shadow-lg
          dark:border-indigo-900/50 dark:bg-slate-900
        ">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-indigo-50 transition-transform duration-500 group-hover:scale-125 dark:bg-indigo-950/50" />

          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
                Total Income
              </p>

              <h2 className="mt-3 text-2xl font-bold text-gray-900 dark:text-slate-100">
                {formatCurrency(totalIncome)}
              </h2>

              <p className="mt-2 text-xs text-gray-400 dark:text-slate-500">
                Across all recorded income
              </p>
            </div>

            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
              <CircleDollarSign size={25} />
            </div>
          </div>
        </div>

        {/* MONTHLY INCOME */}
        <div className="
          group relative overflow-hidden rounded-2xl
          border border-emerald-100 bg-white p-6 shadow-sm
          transition-all duration-300 hover:-translate-y-1 hover:shadow-lg
          dark:border-emerald-900/50 dark:bg-slate-900
        ">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-emerald-50 transition-transform duration-500 group-hover:scale-125 dark:bg-emerald-950/50" />

          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
                This Month
              </p>

              <h2 className="mt-3 text-2xl font-bold text-gray-900 dark:text-slate-100">
                {formatCurrency(monthlyIncome)}
              </h2>

              <p className="mt-2 text-xs text-gray-400 dark:text-slate-500">
                Income received this month
              </p>
            </div>

            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
              <TrendingUp size={25} />
            </div>
          </div>
        </div>
      </div>

      {/* INCOME HISTORY */}
      <div className="
        overflow-hidden rounded-2xl border border-gray-100
        bg-white shadow-sm
        dark:border-slate-800 dark:bg-slate-900
      ">
        <div className="
          flex flex-col gap-2 border-b border-gray-100
          px-5 py-5 sm:flex-row sm:items-center
          sm:justify-between sm:px-6
          dark:border-slate-800
        ">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">
              Income History
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
              All your recorded income transactions.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400">
            <CalendarDays size={16} />
            {incomes.length} {incomes.length === 1 ? "record" : "records"}
          </div>
        </div>

        {sortedIncomes.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-4 rounded-2xl bg-indigo-50 p-5 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
              <Wallet size={34} />
            </div>

            <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-100">
              No income records yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-gray-500 dark:text-slate-400">
              Start tracking your earnings by adding your first income record.
            </p>

            <button
              onClick={openAddDialog}
              className="
                mt-5 inline-flex items-center gap-2
                rounded-xl bg-indigo-600 px-5 py-2.5
                text-sm font-semibold text-white
                transition-all hover:bg-indigo-700 active:scale-95
              "
            >
              <Plus size={17} />
              Add Your First Income
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="
                  bg-gray-50 text-xs uppercase tracking-wider text-gray-500
                  dark:bg-slate-800/70 dark:text-slate-400
                ">
                  <th className="px-6 py-4 font-semibold">
                    Income Source
                  </th>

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

              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {sortedIncomes.map((income) => (
                  <tr
                    key={income.id}
                    className="
                      group transition-colors duration-200
                      hover:bg-indigo-50/40
                      dark:hover:bg-slate-800/60
                    "
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="
                          flex h-10 w-10 items-center justify-center
                          rounded-xl bg-emerald-50 text-emerald-600
                          dark:bg-emerald-950/50 dark:text-emerald-400
                        ">
                          <ArrowUpRight size={20} />
                        </div>

                        <span className="font-semibold text-gray-800 dark:text-slate-200">
                          {income.source}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">
                      {formatDate(income.receivedAt)}
                    </td>

                    <td className="px-6 py-4 text-right font-bold text-emerald-600 dark:text-emerald-400">
                      + {formatCurrency(income.amount)}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditDialog(income)}
                          title="Edit income"
                          className="
                            rounded-lg p-2 text-gray-500
                            transition-all hover:bg-indigo-100
                            hover:text-indigo-600
                            dark:text-slate-400
                            dark:hover:bg-indigo-950
                            dark:hover:text-indigo-400
                          "
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => setDeletingIncome(income)}
                          title="Delete income"
                          className="
                            rounded-lg p-2 text-gray-500
                            transition-all hover:bg-red-100
                            hover:text-red-600
                            dark:text-slate-400
                            dark:hover:bg-red-950/50
                            dark:hover:text-red-400
                          "
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD / EDIT DIALOG */}
      {isDialogOpen && (
        <div
          onClick={closeDialog}
          className="
            fixed inset-0 z-50 flex items-center justify-center
            bg-black/50 p-4 backdrop-blur-sm
          "
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="
              w-full max-w-md animate-in fade-in zoom-in-95
              duration-200 rounded-2xl border border-transparent
              bg-white p-6 text-gray-900 shadow-2xl
              dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100
            "
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">
                  {editingIncome ? "Edit Income" : "Add New Income"}
                </h2>

                <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                  {editingIncome
                    ? "Update your income information."
                    : "Enter the details of your new income."}
                </p>
              </div>

              <button
                onClick={closeDialog}
                disabled={isSaving}
                className="
                  rounded-lg p-2 text-gray-400
                  transition-colors hover:bg-gray-100 hover:text-gray-700
                  dark:hover:bg-slate-800 dark:hover:text-slate-200
                "
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Income Source */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-slate-300">
                  Income Source
                </label>

                <input
                  type="text"
                  name="source"
                  value={formData.source}
                  onChange={handleInputChange}
                  placeholder="e.g. Salary, Freelancing, Business"
                  maxLength={100}
                  required
                  disabled={isSaving}
                  className="
                    w-full rounded-xl border border-gray-200
                    bg-white px-4 py-3 text-sm text-gray-900
                    outline-none transition-all
                    placeholder:text-gray-400
                    focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100
                    dark:border-slate-700 dark:bg-slate-800
                    dark:text-slate-100 dark:placeholder:text-slate-500
                    dark:focus:border-indigo-500 dark:focus:ring-indigo-500/20
                  "
                />
              </div>

              {/* Amount */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-slate-300">
                  Amount ({currencySymbol})
                </label>

                <div className="relative">
                  <CircleDollarSign
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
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
                    className="
                      w-full rounded-xl border border-gray-200
                      bg-white py-3 pl-11 pr-4 text-sm text-gray-900
                      outline-none transition-all
                      placeholder:text-gray-400
                      focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100
                      dark:border-slate-700 dark:bg-slate-800
                      dark:text-slate-100 dark:placeholder:text-slate-500
                      dark:focus:border-indigo-500 dark:focus:ring-indigo-500/20
                    "
                  />
                </div>
              </div>

              {/* Received Date */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-slate-300">
                  Received Date
                </label>

                <input
                  type="date"
                  name="receivedAt"
                  value={formData.receivedAt}
                  onChange={handleInputChange}
                  required
                  disabled={isSaving}
                  className="
                    w-full rounded-xl border border-gray-200
                    bg-white px-4 py-3 text-sm text-gray-900
                    outline-none transition-all
                    focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100
                    dark:border-slate-700 dark:bg-slate-800
                    dark:text-slate-100
                    dark:focus:border-indigo-500 dark:focus:ring-indigo-500/20
                  "
                />
              </div>

              {/* Dialog Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeDialog}
                  disabled={isSaving}
                  className="
                    flex-1 rounded-xl border border-gray-200
                    px-4 py-3 text-sm font-semibold text-gray-600
                    transition-colors hover:bg-gray-50
                    disabled:opacity-50
                    dark:border-slate-700 dark:text-slate-300
                    dark:hover:bg-slate-800
                  "
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="
                    flex flex-1 items-center justify-center gap-2
                    rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600
                    px-4 py-3 text-sm font-semibold text-white
                    shadow-md shadow-indigo-200 transition-all
                    hover:shadow-lg disabled:cursor-not-allowed
                    disabled:opacity-60 dark:shadow-indigo-950/40
                  "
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
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deletingIncome && (
        <div
          onClick={() => !isDeleting && setDeletingIncome(null)}
          className="
            fixed inset-0 z-50 flex items-center justify-center
            bg-black/50 p-4 backdrop-blur-sm
          "
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="
              w-full max-w-sm animate-in fade-in zoom-in-95
              duration-200 rounded-2xl border border-transparent
              bg-white p-6 text-gray-900 shadow-2xl
              dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100
            "
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-950/50 dark:text-red-400">
              <Trash2 size={23} />
            </div>

            <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">
              Delete Income?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-slate-400">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-800 dark:text-slate-200">
                {deletingIncome.source}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeletingIncome(null)}
                disabled={isDeleting}
                className="
                  flex-1 rounded-xl border border-gray-200
                  px-4 py-3 text-sm font-semibold text-gray-600
                  transition-colors hover:bg-gray-50
                  disabled:opacity-50
                  dark:border-slate-700 dark:text-slate-300
                  dark:hover:bg-slate-800
                "
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="
                  flex flex-1 items-center justify-center gap-2
                  rounded-xl bg-red-600 px-4 py-3
                  text-sm font-semibold text-white
                  transition-all hover:bg-red-700
                  disabled:cursor-not-allowed disabled:opacity-60
                "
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
          </div>
        </div>
      )}
    </div>
  );
}
