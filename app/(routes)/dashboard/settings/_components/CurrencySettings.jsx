
"use client";

import React, { useEffect, useState } from "react";
import { Check, Coins, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import {
  getCurrencySettings,
  saveCurrencySettings,
} from "../actions";

const currencies = [
  { code: "INR", name: "Indian Rupee", symbol: "₹" },
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "GBP", name: "British Pound", symbol: "£" },
  { code: "AED", name: "UAE Dirham", symbol: "د.إ" },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥" },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$" },
  { code: "CHF", name: "Swiss Franc", symbol: "CHF" },
];

export default function CurrencySettings() {
  const [currency, setCurrency] = useState("INR");
  const [savedCurrency, setSavedCurrency] = useState("INR");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      try {
        const result = await getCurrencySettings();

        if (result.success) {
          setCurrency(result.currency);
          setSavedCurrency(result.currency);
        }
      } catch (error) {
        console.error(error);
        toast.error("Unable to load currency settings.");
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  const selectedCurrency = currencies.find(
    (item) => item.code === currency
  );

  const formatPreview = (amount) => {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }).format(amount);
    } catch {
      return `${selectedCurrency?.symbol || ""}${amount}`;
    }
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      const result = await saveCurrencySettings(currency);

      if (result.success) {
        setSavedCurrency(currency);
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[220px] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3 dark:bg-indigo-500/15">
            <Coins className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Currency Settings
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Choose your preferred display currency.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
          Select Currency
        </label>

        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          {currencies.map((item) => (
            <option key={item.code} value={item.code}>
              {item.code} - {item.name} ({item.symbol})
            </option>
          ))}
        </select>

        <div className="mt-5 rounded-xl bg-indigo-50 p-5 dark:bg-indigo-500/10">
          <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
            Currency Preview
          </p>

          <p className="mt-2 text-3xl font-bold text-indigo-700 dark:text-indigo-300">
            {formatPreview(12500)}
          </p>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Example amount displayed in {selectedCurrency?.name}.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Saved currency: {savedCurrency}
          </p>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || currency === savedCurrency}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : currency === savedCurrency ? (
              <Check className="h-4 w-4" />
            ) : (
              <Save className="h-4 w-4" />
            )}

            {saving ? "Saving..." : currency === savedCurrency ? "Saved" : "Save Currency"}
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/10">
        <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
          Important information
        </p>
        <p className="mt-1 text-sm text-amber-700 dark:text-amber-200/80">
          This setting changes currency display formatting only. It does not
          convert existing stored amounts using exchange rates.
        </p>
      </div>
    </div>
  );
}
