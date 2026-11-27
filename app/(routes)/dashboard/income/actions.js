
"use server";

import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { db } from "@/utils/dbconfig";
import { Incomes } from "@/utils/schema";

// Get the logged-in user's email
async function getUserEmail() {
  const user = await currentUser();
  const email = user?.emailAddresses?.[0]?.emailAddress;

  if (!email) {
    throw new Error("Please sign in to continue.");
  }

  return email;
}

// Validate income details
function validateIncome(data) {
  const source = String(data.source || "").trim();
  const amount = Number(data.amount);
  const receivedAt = String(data.receivedAt || "");

  if (!source) {
    throw new Error("Please enter an income source.");
  }

  if (source.length > 100) {
    throw new Error("Income source must be under 100 characters.");
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Please enter a valid amount.");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(receivedAt)) {
    throw new Error("Please select a valid received date.");
  }

  const [year, month, day] = receivedAt.split("-").map(Number);
  const checkDate = new Date(Date.UTC(year, month - 1, day));

  if (
    checkDate.getUTCFullYear() !== year ||
    checkDate.getUTCMonth() !== month - 1 ||
    checkDate.getUTCDate() !== day
  ) {
    throw new Error("Please select a valid received date.");
  }

  // Store the selected calendar date safely as an IST date.
  const receivedDate = new Date(
    `${receivedAt}T12:00:00+05:30`
  );

  return {
    source,
    amount: amount.toFixed(2),
    receivedAt: receivedDate,
  };
}

// ADD INCOME
export async function createIncome(data) {
  try {
    const email = await getUserEmail();
    const income = validateIncome(data);

    await db.insert(Incomes).values({
      ...income,
      createdBy: email,
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/income");

    return {
      success: true,
      message: "Income added successfully!",
    };
  } catch (error) {
    console.error("Create income error:", error);

    return {
      success: false,
      message: error.message || "Unable to add income.",
    };
  }
}

// UPDATE INCOME
export async function updateIncome(id, data) {
  try {
    const email = await getUserEmail();
    const incomeId = Number(id);

    if (!Number.isInteger(incomeId) || incomeId <= 0) {
      throw new Error("Invalid income record.");
    }

    const income = validateIncome(data);

    const result = await db
      .update(Incomes)
      .set(income)
      .where(
        and(
          eq(Incomes.id, incomeId),
          eq(Incomes.createdBy, email)
        )
      )
      .returning({ id: Incomes.id });

    if (result.length === 0) {
      throw new Error("Income record not found.");
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/income");

    return {
      success: true,
      message: "Income updated successfully!",
    };
  } catch (error) {
    console.error("Update income error:", error);

    return {
      success: false,
      message: error.message || "Unable to update income.",
    };
  }
}

// DELETE INCOME
export async function deleteIncome(id) {
  try {
    const email = await getUserEmail();
    const incomeId = Number(id);

    if (!Number.isInteger(incomeId) || incomeId <= 0) {
      throw new Error("Invalid income record.");
    }

    const result = await db
      .delete(Incomes)
      .where(
        and(
          eq(Incomes.id, incomeId),
          eq(Incomes.createdBy, email)
        )
      )
      .returning({ id: Incomes.id });

    if (result.length === 0) {
      throw new Error("Income record not found.");
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/income");

    return {
      success: true,
      message: "Income deleted successfully!",
    };
  } catch (error) {
    console.error("Delete income error:", error);

    return {
      success: false,
      message: error.message || "Unable to delete income.",
    };
  }
}
  
// GET MONTHLY INCOME FOR BUDGET PAGE
export async function getMonthlyIncome(month, year) {
  try {
    const email = await getUserEmail();

    const selectedMonth = Number(month);
    const selectedYear = Number(year);

    if (
      !Number.isInteger(selectedMonth) ||
      selectedMonth < 1 ||
      selectedMonth > 12 ||
      !Number.isInteger(selectedYear) ||
      selectedYear < 2000
    ) {
      throw new Error("Invalid selected month or year.");
    }

    const incomeRows = await db
      .select({
        amount: Incomes.amount,
        receivedAt: Incomes.receivedAt,
      })
      .from(Incomes)
      .where(eq(Incomes.createdBy, email));

    const totalIncome = incomeRows.reduce((total, income) => {
      const dateParts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        month: "numeric",
        year: "numeric",
      }).formatToParts(new Date(income.receivedAt));

      const incomeMonth = Number(
        dateParts.find((part) => part.type === "month").value
      );

      const incomeYear = Number(
        dateParts.find((part) => part.type === "year").value
      );

      if (
        incomeMonth === selectedMonth &&
        incomeYear === selectedYear
      ) {
        return total + Number(income.amount || 0);
      }

      return total;
    }, 0);

    return {
      success: true,
      totalIncome,
    };
  } catch (error) {
    console.error("Get monthly income error:", error);

    return {
      success: false,
      totalIncome: 0,
      message: error.message || "Unable to load monthly income.",
    };
  }
}
