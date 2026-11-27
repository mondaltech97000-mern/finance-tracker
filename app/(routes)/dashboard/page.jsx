
import { db } from "@/utils/dbconfig";
import { Budgets, Expenses, Incomes, SavingsGoals } from "@/utils/schema";
import { currentUser } from "@clerk/nextjs/server";
import { and, eq, gte, lt, desc } from "drizzle-orm";
import DashboardContent from "./_components/DashboardContent";

export default async function Dashboard({
  searchParams,
}) {
  const user = await currentUser();

  const email = user?.primaryEmailAddress?.emailAddress;

  if (!email) {
    return <div>Please sign in to continue.</div>;
  }

  const params = await searchParams;

  const now = new Date();

  const indiaDate = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    month: "numeric",
    year: "numeric",
  }).formatToParts(now);

  const currentMonth = Number(
    indiaDate.find((part) => part.type === "month").value
  );

  const currentYear = Number(
    indiaDate.find((part) => part.type === "year").value
  );

  const month = params?.month
    ? Number(params.month)
    : currentMonth;

  const year = params?.year
    ? Number(params.year)
    : currentYear;

  const startDate = new Date(
    `${year}-${String(month).padStart(2, "0")}-01T00:00:00+05:30`
  );

  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear = month === 12 ? year + 1 : year;

  const endDate = new Date(
    `${nextYear}-${String(nextMonth).padStart(2, "0")}-01T00:00:00+05:30`
  );

  // Fetch budgets for the selected month
  const budgets = await db
    .select()
    .from(Budgets)
    .where(
      and(
        eq(Budgets.createdBy, email),
        eq(Budgets.month, month),
        eq(Budgets.year, year)
      )
    );

  // Fetch expenses belonging to the selected month's budgets
  const expenses = await db
    .select({
      id: Expenses.id,
      name: Expenses.name,
      amount: Expenses.amount,
      budgetId: Expenses.budgetId,
      createdAt: Expenses.createdAt,
    })
    .from(Expenses)
    .innerJoin(Budgets, eq(Expenses.budgetId, Budgets.id))
    .where(
      and(
        eq(Budgets.createdBy, email),
        eq(Budgets.month, month),
        eq(Budgets.year, year)
      )
    )
    .orderBy(desc(Expenses.createdAt));

  // Fetch income for the selected month
  const incomeRows = await db
    .select()
    .from(Incomes)
    .where(
      and(
        eq(Incomes.createdBy, email),
        gte(Incomes.receivedAt, startDate),
        lt(Incomes.receivedAt, endDate)
      )
    )
    .orderBy(desc(Incomes.receivedAt));

  const incomes = incomeRows.map((income) => ({
    id: income.id,
    source: income.source,
    amount: Number(income.amount) || 0,
    receivedAt: income.receivedAt.toISOString(),
  }));

  // Fetch all savings goals (goals are not month-specific)
  const savingsGoalRows = await db
    .select()
    .from(SavingsGoals)
    .where(eq(SavingsGoals.createdBy, email))
    .orderBy(desc(SavingsGoals.createdAt));

  const savingsGoals = savingsGoalRows.map((goal) => ({
    id: goal.id,
    name: goal.name,
    targetAmount: Number(goal.targetAmount) || 0,
    savedAmount: Number(goal.savedAmount) || 0,
  }));

  const serializedBudgets = budgets.map((budget) => ({
    ...budget,
    amount: Number(budget.amount) || 0,
  }));

  const serializedExpenses = expenses.map((expense) => ({
    ...expense,
    amount: Number(expense.amount) || 0,
    createdAt: expense.createdAt.toISOString(),
  }));

  return (
    <DashboardContent
      userName={user.firstName || "User"}
      month={month}
      year={year}
      currentMonth={currentMonth}
      currentYear={currentYear}
      budgets={serializedBudgets}
      expenses={serializedExpenses}
      incomes={incomes}
      savingsGoals={savingsGoals}
    />
  );
}
