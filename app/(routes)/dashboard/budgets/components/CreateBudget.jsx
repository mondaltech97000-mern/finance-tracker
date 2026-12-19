"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

import EmojiPicker from "emoji-picker-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";

import {
  Plus,
  Wallet,
  Sparkles,
  CircleDollarSign,
  Loader2,
  X,
} from "lucide-react";

import { createBudget } from "./actions";

const inputClass =
  "h-11 rounded-xl border-border bg-background text-sm font-medium text-foreground placeholder:text-xs placeholder:font-normal placeholder:text-muted-foreground focus-visible:border-brand focus-visible:ring-brand/20";

const labelClass =
  "mb-2 block text-xs font-semibold tracking-wide text-foreground";

const fieldMotion = (index) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay: 0.1 + index * 0.08 },
});

function CreateBudget({ refreshData }) {
  const [emojiIcon, setEmojiIcon] = useState("😊");
  const [openEmojiPicker, setOpenEmojiPicker] = useState(false);

  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");

  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const { user, isLoaded } = useUser();

  const onCreateBudget = async () => {
    if (!name.trim() || !amount || Number(amount) <= 0) {
      toast.error("Please enter valid budget details");
      return;
    }

    if (!isLoaded || !user) {
      toast.error("Please sign in first");
      return;
    }

    const email = user.primaryEmailAddress?.emailAddress;

    if (!email) {
      toast.error("User email not found");
      return;
    }

    try {
      setCreating(true);

      const result = await createBudget(
        name.trim(),
        amount,
        email,
        emojiIcon
      );

      // Handle duplicate budget or validation errors
      if (!result?.success) {
        toast.error(result?.message || "Unable to create budget");
        return;
      }

      // Refresh budget list after successful creation
      await refreshData();

      toast.success("New Budget Created!");

      setName("");
      setAmount("");
      setEmojiIcon("😊");
      setOpenEmojiPicker(false);
      setOpen(false);
    } catch (error) {
      console.error("Create Budget Error:", error);
      toast.error("Failed to create budget");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="w-full md:w-auto">
      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!creating) {
            setOpen(value);
            if (!value) setOpenEmojiPicker(false);
          }
        }}
      >
        {/* Create Budget Card */}
        <DialogTrigger
          render={
            <button
              type="button"
              className="group relative flex min-h-[170px] w-full items-center justify-between overflow-hidden rounded-2xl border border-white/10 bg-navy p-5 text-left shadow-lg shadow-navy/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/20 md:min-h-[120px] md:w-[260px]"
            />
          }
        >
          {/* Glows */}
          <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-brand/30 blur-2xl transition-transform duration-500 group-hover:scale-150" />
          <div className="pointer-events-none absolute -bottom-12 -left-8 h-28 w-28 rounded-full bg-teal-400/15 blur-2xl" />

          <div className="relative z-10 flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand text-navy shadow-lg shadow-emerald-500/30 transition-all duration-300 group-hover:rotate-6 group-hover:scale-105">
              <Plus size={27} strokeWidth={2.5} />
            </div>

            <div>
              <h2 className="text-base font-bold tracking-tight text-white md:text-lg">
                Create Budget
              </h2>

              <p className="mt-1 text-xs font-medium leading-relaxed text-slate-300">
                Plan your monthly spending
              </p>

              <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-brand">
                <Sparkles size={12} />
              </div>
            </div>
          </div>

          <div className="relative z-10 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-300 group-hover:translate-x-1 group-hover:bg-brand group-hover:text-navy sm:flex">
            <Plus size={18} />
          </div>
        </DialogTrigger>

        {/* Create Budget Dialog */}
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card p-0 shadow-2xl sm:max-w-[420px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {/* Dialog Header */}
          <div className="relative overflow-hidden bg-navy px-5 py-6 text-white">
            <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-brand/30 blur-2xl" />
            <div className="absolute -bottom-10 left-0 h-24 w-24 rounded-full bg-teal-400/15 blur-2xl" />

            <div className="relative z-10">
              <motion.div
                initial={{ scale: 0.5, rotate: -20, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
                className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-navy shadow-lg shadow-emerald-500/30"
              >
                <Wallet size={22} />
              </motion.div>

              <DialogHeader className="text-left">
                <DialogTitle className="text-xl font-bold tracking-tight text-white">
                  Create New Budget
                </DialogTitle>

                <DialogDescription className="mt-1.5 text-xs font-medium leading-relaxed text-slate-300">
                  Set a spending limit and take control of your monthly
                  finances.
                </DialogDescription>
              </DialogHeader>
            </div>
          </div>

          {/* Form */}
          <div className="space-y-4 px-5 py-5">
            {/* Emoji Selection */}
            <motion.div {...fieldMotion(0)}>
              <label className={labelClass}>CHOOSE BUDGET ICON</label>

              <div className="relative">
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={() => setOpenEmojiPicker(!openEmojiPicker)}
                  className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-muted text-2xl transition-colors duration-200 hover:border-brand hover:bg-brand/10"
                >
                  {emojiIcon}
                </motion.button>

                {openEmojiPicker && (
                  <div className="absolute left-0 top-14 z-50 max-w-[calc(100vw-4rem)]">
                    <div className="mb-2 flex items-center justify-between rounded-lg bg-card px-3 py-2 shadow">
                      <span className="text-xs font-semibold text-foreground">
                        Select an emoji
                      </span>

                      <button
                        type="button"
                        onClick={() => setOpenEmojiPicker(false)}
                        className="text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <X size={17} />
                      </button>
                    </div>

                    <EmojiPicker
                      onEmojiClick={(emojiObject) => {
                        setEmojiIcon(emojiObject.emoji);
                        setOpenEmojiPicker(false);
                      }}
                      theme="auto"
                    />
                  </div>
                )}
              </div>
            </motion.div>

            {/* Budget Name */}
            <motion.div {...fieldMotion(1)}>
              <label className={labelClass}>BUDGET NAME</label>

              <Input
                placeholder="e.g. Shopping, Food, Travel"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`${inputClass} px-4`}
                maxLength={50}
              />
            </motion.div>

            {/* Budget Amount */}
            <motion.div {...fieldMotion(2)}>
              <label className={labelClass}>MONTHLY BUDGET AMOUNT</label>

              <div className="relative">
                <CircleDollarSign
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                />

                <Input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Enter your budget amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={`${inputClass} pl-11 pr-4`}
                />
              </div>

              <p className="mt-1.5 text-[11px] font-medium leading-relaxed text-muted-foreground">
                Set the maximum amount you want to spend.
              </p>
            </motion.div>
          </div>

          {/* Footer */}
          <DialogFooter className="px-5 pb-7 pt-1">
            <Button
              type="button"
              variant="outline"
              disabled={creating}
              onClick={() => setOpen(false)}
              className="h-10 rounded-xl border-border bg-background px-5 text-xs font-semibold text-muted-foreground hover:bg-muted"
            >
              Cancel
            </Button>

            <Button
              type="button"
              disabled={
                creating || !name.trim() || !amount || Number(amount) <= 0
              }
              onClick={onCreateBudget}
              className="h-10 flex-1 rounded-xl bg-brand text-sm font-semibold text-navy shadow-md shadow-emerald-500/25 transition-all duration-200 hover:bg-brand-dark hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {creating ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus size={17} className="mr-2" />
                  Create Budget
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CreateBudget;