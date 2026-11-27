
"use server";

import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { db } from "@/utils/dbconfig";
import { SavingsGoals } from "@/utils/schema";

async function getUserEmail() {
  const user = await currentUser();
  const email = user?.emailAddresses?.[0]?.emailAddress;

  if (!email) {
    throw new Error("Please sign in to continue.");
  }

  return email;
}

function validateGoal(data) {
  const name = String(data.name || "").trim();
  const targetAmount = Number(data.targetAmount);
  const savedAmount = Number(data.savedAmount ?? 0);

  if (!name) {
    throw new Error("Please enter a goal name.");
  }

  if (name.length > 100) {
    throw new Error("Goal name must be under 100 characters.");
  }

  if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
    throw new Error("Please enter a valid target amount.");
  }

  if (!Number.isFinite(savedAmount) || savedAmount < 0) {
    throw new Error("Please enter a valid saved amount.");
  }

  return {
    name,
    targetAmount: targetAmount.toFixed(2),
    savedAmount: savedAmount.toFixed(2),
  };
}

// CREATE GOAL
export async function createSavingsGoal(data) {
  try {
    const email = await getUserEmail();
    const goal = validateGoal(data);

    await db.insert(SavingsGoals).values({
      ...goal,
      createdBy: email,
    });

    revalidatePath("/dashboard");

    return {
      success: true,
      message: "Savings goal created successfully!",
    };
  } catch (error) {
    console.error("Create savings goal error:", error);

    return {
      success: false,
      message: error.message || "Unable to create savings goal.",
    };
  }
}

// UPDATE GOAL
export async function updateSavingsGoal(id, data) {
  try {
    const email = await getUserEmail();
    const goalId = Number(id);

    if (!Number.isInteger(goalId) || goalId <= 0) {
      throw new Error("Invalid savings goal.");
    }

    const goal = validateGoal(data);

    const result = await db
      .update(SavingsGoals)
      .set(goal)
      .where(
        and(
          eq(SavingsGoals.id, goalId),
          eq(SavingsGoals.createdBy, email)
        )
      )
      .returning({ id: SavingsGoals.id });

    if (result.length === 0) {
      throw new Error("Savings goal not found.");
    }

    revalidatePath("/dashboard");

    return {
      success: true,
      message: "Savings goal updated successfully!",
    };
  } catch (error) {
    console.error("Update savings goal error:", error);

    return {
      success: false,
      message: error.message || "Unable to update savings goal.",
    };
  }
}

// DELETE GOAL
export async function deleteSavingsGoal(id) {
  try {
    const email = await getUserEmail();
    const goalId = Number(id);

    if (!Number.isInteger(goalId) || goalId <= 0) {
      throw new Error("Invalid savings goal.");
    }

    const result = await db
      .delete(SavingsGoals)
      .where(
        and(
          eq(SavingsGoals.id, goalId),
          eq(SavingsGoals.createdBy, email)
        )
      )
      .returning({ id: SavingsGoals.id });

    if (result.length === 0) {
      throw new Error("Savings goal not found.");
    }

    revalidatePath("/dashboard");

    return {
      success: true,
      message: "Savings goal deleted successfully!",
    };
  } catch (error) {
    console.error("Delete savings goal error:", error);

    return {
      success: false,
      message: error.message || "Unable to delete savings goal.",
    };
  }
}
