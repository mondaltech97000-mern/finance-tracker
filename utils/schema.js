import { sql } from "drizzle-orm";
import {
  integer,
  numeric,
  pgTable,
  serial,
  varchar,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// -------------------------
// Budgets Table
// -------------------------
export const Budgets = pgTable("budgets", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  amount: varchar("amount").notNull(),
  icon: varchar("icon"),
  createdBy: varchar("createdBy").notNull(),

  month: integer("month")
    .notNull()
    .default(sql`EXTRACT(MONTH FROM CURRENT_DATE)::integer`),

  year: integer("year")
    .notNull()
    .default(sql`EXTRACT(YEAR FROM CURRENT_DATE)::integer`),
});

// -------------------------
// Expenses Table
// -------------------------
export const Expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),

  amount: numeric("amount")
    .notNull()
    .default("0"),

  budgetId: integer("budgetId")
    .references(() => Budgets.id),

  createdAt: timestamp("createdAt")
    .defaultNow()
    .notNull(),
});

// -------------------------
// Income Table
// -------------------------
export const Incomes = pgTable("incomes", {
  id: serial("id").primaryKey(),

  source: varchar("source").notNull(),

  amount: numeric("amount")
    .notNull()
    .default("0"),

  receivedAt: timestamp("receivedAt")
    .defaultNow()
    .notNull(),

  createdBy: varchar("createdBy").notNull(),

  createdAt: timestamp("createdAt")
    .defaultNow()
    .notNull(),
});

// -------------------------
// Savings Goals Table
// -------------------------
export const SavingsGoals = pgTable("savings_goals", {
  id: serial("id").primaryKey(),

  name: varchar("name").notNull(),

  targetAmount: numeric("targetAmount")
    .notNull()
    .default("0"),

  savedAmount: numeric("savedAmount")
    .notNull()
    .default("0"),

  createdBy: varchar("createdBy").notNull(),

  createdAt: timestamp("createdAt")
    .defaultNow()
    .notNull(),
});


// -------------------------
// User Settings Table
// -------------------------
export const UserSettings = pgTable(
  "user_settings",
  {
    id: serial("id").primaryKey(),

    createdBy: varchar("createdBy").notNull(),

    currency: varchar("currency")
      .notNull()
      .default("INR"),

    createdAt: timestamp("createdAt")
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updatedAt")
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    createdByUnique: uniqueIndex(
      "user_settings_created_by_unique"
    ).on(table.createdBy),
  })
);
