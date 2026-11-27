
"use client";

import React, { useState } from "react";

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
  IndianRupee,
  Loader2,
  X,
} from "lucide-react";

import { createBudget } from "./actions";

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
              className="
                group relative flex min-h-[170px] w-full
                items-center justify-between overflow-hidden
                rounded-2xl border border-indigo-100
                bg-gradient-to-br from-indigo-600
                via-indigo-600 to-violet-700
                p-5 text-left shadow-lg shadow-indigo-200/50
                transition-all duration-300
                hover:-translate-y-1 hover:shadow-xl
                hover:shadow-indigo-300/50
                md:min-h-[120px] md:w-[260px] md:p-5
              "
            />
          }
        >
          <div
            className="
              pointer-events-none absolute -right-8 -top-10
              h-36 w-36 rounded-full bg-white/10
              transition-transform duration-500
              group-hover:scale-150
            "
          />

          <div className="relative z-10 flex items-center gap-4">
            <div
              className="
                flex h-14 w-14 shrink-0 items-center
                justify-center rounded-2xl
                bg-white/15 text-white
                ring-1 ring-white/20
                transition-all duration-300
                group-hover:rotate-6 group-hover:bg-white/25
              "
            >
              <Plus size={27} strokeWidth={2.5} />
            </div>

            <div>
              <h2
                className="
                  text-base font-bold tracking-tight text-white
                  md:text-lg
                "
              >
                Create Budget
              </h2>

              <p
                className="
                  mt-1 text-xs font-medium
                  leading-relaxed text-indigo-100
                "
              >
                Plan your monthly spending
              </p>

              <div
                className="
                  mt-3 flex items-center gap-1.5
                  text-[11px] font-semibold
                  tracking-wide text-white/90
                "
              >
                <Sparkles size={12} />
              </div>
            </div>
          </div>

          <div
            className="
              relative z-10 hidden h-9 w-9 shrink-0
              items-center justify-center rounded-full
              bg-white/15 text-white
              transition-all duration-300
              group-hover:translate-x-1 group-hover:bg-white/25
              sm:flex
            "
          >
            <Plus size={18} />
          </div>
        </DialogTrigger>

        {/* Create Budget Dialog */}
        <DialogContent
          className="
            max-h-[90vh] overflow-y-auto
            rounded-2xl border border-slate-200
            bg-white p-0 shadow-2xl
            sm:max-w-[420px]
            [scrollbar-width:none]
            [&::-webkit-scrollbar]:hidden
            dark:border-gray-800 dark:bg-gray-950
          "
        >
          {/* Dialog Header */}
          <div
            className="
              relative overflow-hidden
              bg-gradient-to-br from-indigo-600 to-violet-700
              px-5 py-6 text-white
            "
          >
            <div
              className="
                absolute -right-8 -top-10
                h-32 w-32 rounded-full bg-white/10
              "
            />

            <div className="relative z-10">
              <div
                className="
                  mb-3 flex h-11 w-11 items-center
                  justify-center rounded-xl bg-white/15
                  ring-1 ring-white/20
                "
              >
                <Wallet size={22} />
              </div>

              <DialogHeader className="text-left">
                <DialogTitle
                  className="
                    text-xl font-bold tracking-tight text-white
                  "
                >
                  Create New Budget
                </DialogTitle>

                <DialogDescription
                  className="
                    mt-1.5 text-xs font-medium
                    leading-relaxed text-indigo-100
                  "
                >
                  Set a spending limit and take control
                  of your monthly finances.
                </DialogDescription>
              </DialogHeader>
            </div>
          </div>

          {/* Form */}
          <div className="space-y-4 px-5 py-5">
            {/* Emoji Selection */}
            <div>
              <label
                className="
                  mb-2 block text-xs font-semibold
                  tracking-wide text-slate-700
                  dark:text-gray-300
                "
              >
                CHOOSE BUDGET ICON
              </label>

              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setOpenEmojiPicker(!openEmojiPicker)
                  }
                  className="
                    flex h-12 w-12 items-center
                    justify-center rounded-xl
                    border border-slate-200
                    bg-slate-50 text-2xl
                    transition-all duration-200
                    hover:border-indigo-400
                    hover:bg-indigo-50
                    dark:border-gray-700
                    dark:bg-gray-900
                    dark:hover:border-indigo-500
                    dark:hover:bg-indigo-500/10
                  "
                >
                  {emojiIcon}
                </button>

                {openEmojiPicker && (
                  <div
                    className="
                      absolute left-0 top-14 z-50
                      max-w-[calc(100vw-4rem)]
                    "
                  >
                    <div
                      className="
                        mb-2 flex items-center
                        justify-between rounded-lg
                        bg-white px-3 py-2 shadow
                        dark:bg-gray-800
                      "
                    >
                      <span
                        className="
                          text-xs font-semibold text-slate-700
                          dark:text-gray-200
                        "
                      >
                        Select an emoji
                      </span>

                      <button
                        type="button"
                        onClick={() => setOpenEmojiPicker(false)}
                        className="
                          text-slate-500
                          hover:text-slate-800
                          dark:text-gray-400
                          dark:hover:text-white
                        "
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
            </div>

            {/* Budget Name */}
            <div>
              <label
                className="
                  mb-2 block text-xs font-semibold
                  tracking-wide text-slate-700
                  dark:text-gray-300
                "
              >
                BUDGET NAME
              </label>

              <Input
                placeholder="e.g. Shopping, Food, Travel"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="
                  h-11 rounded-xl border-slate-200
                  bg-slate-50 px-4 text-sm font-medium
                  text-slate-800
                  placeholder:text-xs placeholder:font-normal
                  placeholder:text-slate-400
                  focus-visible:border-indigo-500
                  focus-visible:ring-indigo-100
                  dark:border-gray-700
                  dark:bg-gray-900
                  dark:text-gray-100
                  dark:placeholder:text-gray-500
                  dark:focus-visible:border-indigo-500
                  dark:focus-visible:ring-indigo-500/20
                "
                maxLength={50}
              />
            </div>

            {/* Budget Amount */}
            <div>
              <label
                className="
                  mb-2 block text-xs font-semibold
                  tracking-wide text-slate-700
                  dark:text-gray-300
                "
              >
                MONTHLY BUDGET AMOUNT
              </label>

              <div className="relative">
                <IndianRupee
                  size={16}
                  className="
                    absolute left-4 top-1/2
                    -translate-y-1/2 text-slate-400
                    dark:text-gray-500
                  "
                />

                <Input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Enter your budget amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="
                    h-11 rounded-xl border-slate-200
                    bg-slate-50 pl-11 pr-4
                    text-sm font-medium text-slate-800
                    placeholder:text-xs placeholder:font-normal
                    placeholder:text-slate-400
                    focus-visible:border-indigo-500
                    focus-visible:ring-indigo-100
                    dark:border-gray-700
                    dark:bg-gray-900
                    dark:text-gray-100
                    dark:placeholder:text-gray-500
                    dark:focus-visible:border-indigo-500
                    dark:focus-visible:ring-indigo-500/20
                  "
                />
              </div>

              <p
                className="
                  mt-1.5 text-[11px] font-medium
                  leading-relaxed text-slate-400
                  dark:text-gray-500
                "
              >
                Set the maximum amount you want to spend.
              </p>
            </div>
          </div>

          {/* Footer */}
          <DialogFooter className="px-5 pb-7 pt-1">
            <Button
              type="button"
              variant="outline"
              disabled={creating}
              onClick={() => setOpen(false)}
              className="
                h-10 rounded-xl border-slate-200
                bg-white px-5 text-xs font-semibold
                text-slate-600 hover:bg-slate-100
                dark:border-gray-700
                dark:bg-gray-900
                dark:text-gray-300
                dark:hover:bg-gray-800
              "
            >
              Cancel
            </Button>

            <Button
              type="button"
              disabled={
                creating ||
                !name.trim() ||
                !amount ||
                Number(amount) <= 0
              }
              onClick={onCreateBudget}
              className="
                h-10 flex-1 rounded-xl
                bg-indigo-600 text-sm font-semibold text-white
                shadow-md shadow-indigo-200
                transition-all duration-200
                hover:bg-indigo-700
                disabled:cursor-not-allowed
                disabled:opacity-50
                dark:shadow-none
              "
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
