
import React from "react";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";

import { db } from "@/utils/dbconfig";
import { Incomes } from "@/utils/schema";
import IncomeManager from "./_components/IncomeManager";

export default async function IncomePage() {
  const user = await currentUser();
  const email = user?.emailAddresses?.[0]?.emailAddress;

  if (!email) {
    redirect("/sign-in");
  }

  const incomeRows = await db
    .select()
    .from(Incomes)
    .where(eq(Incomes.createdBy, email))
    .orderBy(desc(Incomes.receivedAt), desc(Incomes.createdAt));

  const incomes = incomeRows.map((income) => ({
    id: income.id,
    source: income.source,
    amount: Number(income.amount) || 0,
    receivedAt: income.receivedAt.toISOString(),
  }));

  return <IncomeManager incomes={incomes} />;
}
