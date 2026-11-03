"use server";

import { db } from "@/utils/dbconfig";
import { Budgets, Expenses } from "@/utils/schema";
import {
  getTableColumns,
  eq,
  and,
  sql,
  desc,
  ne,
} from "drizzle-orm";
import { currentUser } from "@clerk/nextjs/server";

// VERIFY LOGGED-IN USER
async function getUserEmail() {
  const user = await currentUser();

  if (!user) {
    throw new Error("User not authenticated");
  }

  const email = user.primaryEmailAddress?.emailAddress;

  if (!email) {
    throw new Error("User email not found");
  }

  return email;
}

// GET BUDGET INFORMATION
export async function getBudgetInfo(budgetId) {
  try {
    const email = await getUserEmail();

    const result = await db
      .select({
        ...getTableColumns(Budgets),
        totalSpend: sql`coalesce(sum(${Expenses.amount}), 0)`.mapWith(Number),
        totalItem: sql`count(${Expenses.id})`.mapWith(Number),
      })
      .from(Budgets)
      .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
      .where(
        and(
          eq(Budgets.createdBy, email),
          eq(Budgets.id, Number(budgetId))
        )
      )
      .groupBy(Budgets.id);

    return result;
  } catch (error) {
    console.error("Get Budget Error:", error);
    throw new Error(error.message || "Failed to fetch budget information");
  }
}

// CREATE NEW EXPENSE
export async function createExpense(name, amount, budgetId) {
  try {
    const email = await getUserEmail();

    const trimmedName = name?.trim();
    const numericAmount = Number(amount);

    if (
      !trimmedName ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      throw new Error("Invalid expense details");
    }

    const numericBudgetId = Number(budgetId);

    if (!Number.isInteger(numericBudgetId) || numericBudgetId <= 0) {
      throw new Error("Invalid budget ID");
    }

    const budget = await db
      .select({
        id: Budgets.id,
      })
      .from(Budgets)
      .where(
        and(
          eq(Budgets.id, numericBudgetId),
          eq(Budgets.createdBy, email)
        )
      )
      .limit(1);

    if (budget.length === 0) {
      throw new Error("Budget not found");
    }

    const result = await db
      .insert(Expenses)
      .values({
        name: trimmedName,
        amount: String(numericAmount),
        budgetId: numericBudgetId,
      })
      .returning({
        insertedId: Expenses.id,
      });

    return result[0];
  } catch (error) {
    console.error("Create Expense Error:", error);
    throw new Error(error.message || "Failed to create expense");
  }
}

// UPDATE EXISTING BUDGET
export async function updateBudget(budgetId, name, amount, icon) {
  try {
    const email = await getUserEmail();

    const numericBudgetId = Number(budgetId);
    const numericAmount = Number(amount);
    const trimmedName = name?.trim();

    if (!Number.isInteger(numericBudgetId) || numericBudgetId <= 0) {
      throw new Error("Invalid budget ID");
    }

    if (!trimmedName) {
      throw new Error("Budget name is required");
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new Error("Please enter a valid budget amount");
    }

    // Get the existing budget and verify ownership.
    const existingBudget = await db
      .select({
        id: Budgets.id,
        month: Budgets.month,
        year: Budgets.year,
      })
      .from(Budgets)
      .where(
        and(
          eq(Budgets.id, numericBudgetId),
          eq(Budgets.createdBy, email)
        )
      )
      .limit(1);

    if (existingBudget.length === 0) {
      throw new Error("Budget not found or access denied");
    }

    const currentBudget = existingBudget[0];
    const normalizedName = trimmedName.toLowerCase();

    // Prevent another budget with the same name
    // for this user in the same month and year.
    // Exclude the budget currently being edited.
    const duplicateBudget = await db
      .select({
        id: Budgets.id,
      })
      .from(Budgets)
      .where(
        and(
          eq(Budgets.createdBy, email),
          eq(Budgets.month, currentBudget.month),
          eq(Budgets.year, currentBudget.year),
          ne(Budgets.id, numericBudgetId),
          sql`lower(trim(${Budgets.name})) = ${normalizedName}`
        )
      )
      .limit(1);

    if (duplicateBudget.length > 0) {
      throw new Error(
        `"${trimmedName}" budget already exists for this month.`
      );
    }

    const result = await db
      .update(Budgets)
      .set({
        name: trimmedName,
        amount: String(numericAmount),
        icon: icon || "😊",
      })
      .where(
        and(
          eq(Budgets.id, numericBudgetId),
          eq(Budgets.createdBy, email)
        )
      )
      .returning({
        id: Budgets.id,
      });

    if (result.length === 0) {
      throw new Error("Budget not found or access denied");
    }

    return { success: true };
  } catch (error) {
    console.error("Update Budget Error:", error);
    throw new Error(error.message || "Failed to update budget");
  }
}

// UPDATE EXISTING EXPENSE
export async function updateExpense(expenseId, budgetId, name, amount) {
  try {
    const email = await getUserEmail();

    const numericExpenseId = Number(expenseId);
    const numericBudgetId = Number(budgetId);
    const numericAmount = Number(amount);
    const trimmedName = name?.trim();

    if (
      !Number.isInteger(numericExpenseId) ||
      numericExpenseId <= 0 ||
      !Number.isInteger(numericBudgetId) ||
      numericBudgetId <= 0
    ) {
      throw new Error("Invalid expense or budget ID");
    }

    if (!trimmedName) {
      throw new Error("Expense name is required");
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new Error("Please enter a valid expense amount");
    }

    // Verify that the logged-in user owns this budget.
    const budget = await db
      .select({
        id: Budgets.id,
      })
      .from(Budgets)
      .where(
        and(
          eq(Budgets.id, numericBudgetId),
          eq(Budgets.createdBy, email)
        )
      )
      .limit(1);

    if (budget.length === 0) {
      throw new Error("Budget not found or access denied");
    }

    // Update only the expense belonging to this budget.
    const result = await db
      .update(Expenses)
      .set({
        name: trimmedName,
        amount: String(numericAmount),
      })
      .where(
        and(
          eq(Expenses.id, numericExpenseId),
          eq(Expenses.budgetId, numericBudgetId)
        )
      )
      .returning({
        id: Expenses.id,
      });

    if (result.length === 0) {
      throw new Error("Expense not found");
    }

    return { success: true };
  } catch (error) {
    console.error("Update Expense Error:", error);
    throw new Error(error.message || "Failed to update expense");
  }
}

// GET EXPENSE LIST
export async function getExpensesList(budgetId) {
  try {
    const email = await getUserEmail();
    const numericBudgetId = Number(budgetId);

    if (!Number.isInteger(numericBudgetId) || numericBudgetId <= 0) {
      throw new Error("Invalid budget ID");
    }

    const budget = await db
      .select({
        id: Budgets.id,
      })
      .from(Budgets)
      .where(
        and(
          eq(Budgets.id, numericBudgetId),
          eq(Budgets.createdBy, email)
        )
      )
      .limit(1);

    if (budget.length === 0) {
      throw new Error("Budget not found");
    }

    // Return every transaction separately.
    // Grouping is handled by ExpenseListTable.jsx.
    const result = await db
      .select()
      .from(Expenses)
      .where(eq(Expenses.budgetId, numericBudgetId))
      .orderBy(desc(Expenses.id));

    return result;
  } catch (error) {
    console.error("Get Expenses Error:", error);
    throw new Error(error.message || "Failed to fetch expenses");
  }
}

// DELETE EXPENSE
export async function deleteExpense(expenseId, budgetId) {
  try {
    const email = await getUserEmail();

    const numericExpenseId = Number(expenseId);
    const numericBudgetId = Number(budgetId);

    if (
      !Number.isInteger(numericExpenseId) ||
      numericExpenseId <= 0 ||
      !Number.isInteger(numericBudgetId) ||
      numericBudgetId <= 0
    ) {
      throw new Error("Invalid expense or budget ID");
    }

    const budget = await db
      .select({
        id: Budgets.id,
      })
      .from(Budgets)
      .where(
        and(
          eq(Budgets.id, numericBudgetId),
          eq(Budgets.createdBy, email)
        )
      )
      .limit(1);

    if (budget.length === 0) {
      throw new Error("Budget not found");
    }

    const result = await db
      .delete(Expenses)
      .where(
        and(
          eq(Expenses.id, numericExpenseId),
          eq(Expenses.budgetId, numericBudgetId)
        )
      )
      .returning({
        id: Expenses.id,
      });

    if (result.length === 0) {
      throw new Error("Expense not found");
    }

    return { success: true };
  } catch (error) {
    console.error("Delete Expense Error:", error);
    throw new Error(error.message || "Failed to delete expense");
  }
}

// DELETE BUDGET AND ALL ASSOCIATED EXPENSES
export async function deleteBudget(budgetId) {
  try {
    const email = await getUserEmail();
    const numericBudgetId = Number(budgetId);

    if (!Number.isInteger(numericBudgetId) || numericBudgetId <= 0) {
      throw new Error("Invalid budget ID");
    }

    const budget = await db
      .select({
        id: Budgets.id,
      })
      .from(Budgets)
      .where(
        and(
          eq(Budgets.id, numericBudgetId),
          eq(Budgets.createdBy, email)
        )
      )
      .limit(1);

    if (budget.length === 0) {
      throw new Error("Budget not found or access denied");
    }

    await db
      .delete(Expenses)
      .where(eq(Expenses.budgetId, numericBudgetId));

    const deletedBudget = await db
      .delete(Budgets)
      .where(
        and(
          eq(Budgets.id, numericBudgetId),
          eq(Budgets.createdBy, email)
        )
      )
      .returning({
        id: Budgets.id,
      });

    if (deletedBudget.length === 0) {
      throw new Error("Failed to delete budget");
    }

    return { success: true };
  } catch (error) {
    console.error("Delete Budget Error:", error);
    throw new Error(error.message || "Failed to delete budget");
  }
}
// Get all expenses belonging to the signed-in user
export async function getAllExpenses() {
  try {
    const email = await getUserEmail();

    const result = await db
      .select({
        ...getTableColumns(Expenses),
        budgetName: Budgets.name,
        budgetIcon: Budgets.icon,
      })
      .from(Expenses)
      .innerJoin(
        Budgets,
        eq(Expenses.budgetId, Budgets.id)
      )
      .where(eq(Budgets.createdBy, email))
      .orderBy(desc(Expenses.createdAt));

    return result;
  } catch (error) {
    console.error("Get All Expenses Error:", error);
    throw new Error(error.message || "Failed to fetch expenses");
  }
}