"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Coins, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { getCurrencySettings, saveCurrencySettings } from "../actions";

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

  const selectedCurrency = currencies.find((item) => item.code === currency);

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
        <Loader2 className="h-7 w-7 animate-spin text-brand" />
      </div>
    );
  }

  const unchanged = currency === savedCurrency;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-brand/10 p-3">
          <Coins className="h-6 w-6 text-brand-dark dark:text-brand" />
        </div>

        <div>
          <h2 className="text-xl font-bold text-foreground">
            Currency Settings
          </h2>
          <p className="text-sm text-muted-foreground">
            Choose your preferred display currency.
          </p>
        </div>
      </div>

      {/* Currency choices */}
      <div>
        <label className="mb-3 block text-sm font-semibold text-foreground">
          Select Currency
        </label>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {currencies.map((item, index) => {
            const active = item.code === currency;

            return (
              <motion.button
                key={item.code}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.04 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setCurrency(item.code)}
                aria-pressed={active}
                className={`relative flex items-center gap-3 rounded-xl border p-3 text-left transition-colors duration-200 ${
                  active
                    ? "border-brand bg-brand/10 ring-1 ring-brand/30"
                    : "border-border bg-background hover:border-brand/50"
                }`}
              >
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg font-bold transition-colors ${
                    item.symbol.length > 2 ? "text-[10px]" : "text-sm"
                  } ${
                    active ? "bg-brand text-navy" : "bg-muted text-foreground"
                  }`}
                >
                  {item.symbol}
                </span>

                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-foreground">
                    {item.code}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {item.name}
                  </span>
                </span>

                {active && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 20 }}
                    className="absolute right-2 top-2 text-brand"
                  >
                    <Check size={15} strokeWidth={3} />
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Preview */}
      <div className="relative overflow-hidden rounded-2xl bg-navy p-6 text-white">
        <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-brand/30 blur-3xl" />

        <div className="relative">
          <p className="text-sm font-medium text-slate-300">
            Currency Preview
          </p>

          <motion.p
            key={currency}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-2 text-3xl font-bold text-brand"
          >
            {formatPreview(12500)}
          </motion.p>

          <p className="mt-1 text-xs text-slate-400">
            Example amount displayed in {selectedCurrency?.name}.
          </p>
        </div>
      </div>

      {/* Save */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Saved currency: {savedCurrency}
        </p>

        <motion.button
          type="button"
          whileTap={!saving && !unchanged ? { scale: 0.95 } : undefined}
          onClick={handleSave}
          disabled={saving || unchanged}
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-navy shadow-md shadow-emerald-500/25 transition-colors hover:bg-brand-dark hover:text-white disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : unchanged ? (
            <Check className="h-4 w-4" />
          ) : (
            <Save className="h-4 w-4" />
          )}

          {saving ? "Saving..." : unchanged ? "Saved" : "Save Currency"}
        </motion.button>
      </div>

      {/* Info */}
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