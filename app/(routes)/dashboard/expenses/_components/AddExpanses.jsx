"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { createExpense } from "../[id]/actions";

const inputClass =
  "h-11 rounded-xl border-border bg-background text-foreground placeholder:text-muted-foreground focus-visible:border-brand focus-visible:ring-brand/20";

function AddExpanses({ budgetId, refreshData }) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const canSubmit = name.trim() && amount && Number(amount) > 0 && !loading;

  const addNewExpense = async () => {
    try {
      setLoading(true);

      const result = await createExpense(name, amount, budgetId);

      if (result) {
        toast.success("New Expense Added!");

        setName("");
        setAmount("");

        // Fetch updated budget and expenses immediately
        await refreshData();
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to add expense");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!canSubmit) return;

    addNewExpense();
  };

  return (
    <div className="group relative flex h-full min-h-[220px] flex-col justify-center overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-300 hover:border-brand/40 hover:shadow-xl hover:shadow-emerald-500/10">
      {/* Hover glow */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand/0 blur-2xl transition-all duration-500 group-hover:bg-brand/20" />

      <div className="relative mb-4 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand-dark transition-transform duration-300 group-hover:rotate-90 dark:text-brand">
          <Plus size={20} />
        </span>

        <h2 className="text-lg font-bold text-foreground">Add New Expense</h2>
      </div>

      <form onSubmit={handleSubmit} className="relative space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-muted-foreground">
            Expense Name
          </label>

          <Input
            placeholder="Enter Expense Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-muted-foreground">
            Amount
          </label>

          <Input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Enter Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={loading}
            className={inputClass}
          />
        </div>

        <motion.div whileTap={canSubmit ? { scale: 0.97 } : undefined}>
          <Button
            type="submit"
            disabled={!canSubmit}
            className="h-11 w-full rounded-xl bg-brand font-semibold text-navy shadow-md shadow-emerald-500/25 transition-all duration-300 hover:bg-brand-dark hover:text-white disabled:opacity-50 disabled:shadow-none"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="mr-2 animate-spin" />
                Adding...
              </>
            ) : (
              "Add New Expense"
            )}
          </Button>
        </motion.div>
      </form>
    </div>
  );
}

export default AddExpanses;