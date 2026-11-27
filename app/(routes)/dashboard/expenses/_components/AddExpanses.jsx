
"use client";

import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { createExpense } from "../[id]/actions";

function AddExpanses({ budgetId, refreshData }) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="flex h-full min-h-[220px] flex-col justify-center rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:shadow-black/20">

      <h2 className="mb-4 text-lg font-bold text-slate-800 dark:text-white">
        Add New Expense
      </h2>

      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">
            Expense Name
          </label>

          <Input
            placeholder="Enter Expense Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
            className="border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">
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
            className="border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
          />
        </div>

        <Button
          className="w-full bg-indigo-600 text-white transition-all duration-300 hover:bg-indigo-700 active:scale-[0.98] dark:bg-indigo-600 dark:hover:bg-indigo-500"
          onClick={addNewExpense}
          disabled={
            !name.trim() ||
            !amount ||
            Number(amount) <= 0 ||
            loading
          }
        >
          {loading ? "Adding..." : "Add New Expense"}
        </Button>
      </div>
    </div>
  );
}

export default AddExpanses;
