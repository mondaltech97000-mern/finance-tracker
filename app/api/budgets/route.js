
import { NextResponse } from "next/server";

import { db } from "@/utils/dbconfig";
import { Budgets, Expenses } from "@/utils/schema";
import {
  and,
  eq,
  desc,
  getTableColumns,
  sql,
} from "drizzle-orm";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const email = searchParams.get("email");

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }
    // Default current month/year using Indian time
    const dateParts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      month: "numeric",
      year: "numeric",
    }).formatToParts(new Date());

    const currentMonth = Number(
      dateParts.find((part) => part.type === "month").value
    );
    const currentYear = Number(
      dateParts.find((part) => part.type === "year").value
    );
    const month = Number(
      searchParams.get("month") || currentMonth
    );
    const year = Number(
      searchParams.get("year") || currentYear
    );

    if (
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12 ||
      !Number.isInteger(year) ||
      year < 2000 ||
      year > 2100
    ) {
      return NextResponse.json(
        { error: "Invalid month or year" },
        { status: 400 }
      );
    }
    const result = await db
      .select({
        ...getTableColumns(Budgets),

        totalSpend: sql`
          COALESCE(SUM(${Expenses.amount}), 0)
        `.mapWith(Number),
        totalItem: sql`
          COUNT(${Expenses.id})
        `.mapWith(Number),
      })
      .from(Budgets)
      .leftJoin(
        Expenses,
        eq(Budgets.id, Expenses.budgetId)
      )
      .where(
        and(
          eq(Budgets.createdBy, email),
          eq(Budgets.month, month),
          eq(Budgets.year, year)
        )
      )
      .groupBy(Budgets.id)
      .orderBy(desc(Budgets.id));

    return NextResponse.json(result);

  } catch (error) {
    console.error("Budget API Error:", error);

    return NextResponse.json(
      { error: "Failed to fetch budgets" },
      { status: 500 }
    );
  }
}
