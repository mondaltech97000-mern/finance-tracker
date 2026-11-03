"use server";

import { db } from "@/utils/dbconfig";
import { Budgets } from "@/utils/schema";
import { currentUser } from "@clerk/nextjs/server";
import { and, eq, sql } from "drizzle-orm";

export async function createBudget(name, amount, email, icon) {
  try {
    const user = await currentUser();

    if (!user) {
      return {
        success: false,
        message: "Please sign in to create a budget.",
      };
    }

    const userEmail = user.emailAddresses?.find(
      (item) => item.id === user.primaryEmailAddressId
    )?.emailAddress;

    const trimmedName = name?.trim();

    if (!trimmedName || !amount || Number(amount) <= 0 || !userEmail) {
      return {
        success: false,
        message: "Please enter valid budget details.",
      };
    }

    // Current month and year using Indian Standard Time
    const dateParts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      month: "numeric",
      year: "numeric",
    }).formatToParts(new Date());

    const month = Number(
      dateParts.find((part) => part.type === "month").value
    );

    const year = Number(
      dateParts.find((part) => part.type === "year").value
    );

    // Check duplicate budget name for this user and month
    const existingBudget = await db
      .select({
        id: Budgets.id,
      })
      .from(Budgets)
      .where(
        and(
          eq(Budgets.createdBy, userEmail),
          eq(Budgets.month, month),
          eq(Budgets.year, year),
          sql`lower(trim(${Budgets.name})) = lower(trim(${trimmedName}))`
        )
      );

    if (existingBudget.length > 0) {
      return {
        success: false,
        message: `"${trimmedName}" budget already exists for this month.`,
      };
    }

    // Create budget
    const result = await db
      .insert(Budgets)
      .values({
        name: trimmedName,
        amount: String(amount),
        createdBy: userEmail,
        icon: icon,
        month: month,
        year: year,
      })
      .returning({
        insertedID: Budgets.id,
      });

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error("Create Budget Error:", error);

    return {
      success: false,
      message: "Something went wrong while creating your budget.",
    };
  }
}