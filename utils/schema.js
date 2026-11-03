

import { sql } from "drizzle-orm";

import {
  integer,
  numeric,
  pgTable,
  serial,
  varchar,
  timestamp,
} from "drizzle-orm/pg-core";


// Budgets Table
export const Budgets = pgTable("budgets", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  amount: varchar("amount").notNull(),
  icon: varchar("icon"),

  createdBy: varchar("createdBy").notNull(),

  // Automatically default existing and new records to current month/year
  month: integer("month")
    .notNull()
    .default(sql`EXTRACT(MONTH FROM CURRENT_DATE)::integer`),
  year: integer("year")
    .notNull()
    .default(sql`EXTRACT(YEAR FROM CURRENT_DATE)::integer`),
});

// Expenses Table
export const Expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),

  name: varchar("name").notNull(),

  amount: numeric("amount").notNull().default("0"),

  budgetId: integer("budgetId").references(() => Budgets.id),

  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
