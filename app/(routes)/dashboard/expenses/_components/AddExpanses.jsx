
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
    <div className="
      flex h-full min-h-[220px] flex-col justify-center
      rounded-2xl border border-slate-200
      bg-white p-5 shadow-sm
      transition-all duration-300 hover:shadow-md
    ">
      <h2 className="mb-4 text-lg font-bold text-slate-800">
        Add New Expense
      </h2>

      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-600">
            Expense Name
          </label>

          <Input
            placeholder="Enter Expense Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-600">
            Amount
          </label>

          <Input
            type="number"
            min="0"
            placeholder="Enter Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <Button
          className="w-full"
          onClick={addNewExpense}
          disabled={!name.trim() || !amount || Number(amount) <= 0 || loading}
        >
          {loading ? "Adding..." : "Add New Expense"}
        </Button>
      </div>
    </div>
  );
}

export default AddExpanses;
