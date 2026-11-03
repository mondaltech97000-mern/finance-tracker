-- CREATE TABLE "budgets" (
-- 	"id" serial PRIMARY KEY,
-- 	"name" varchar NOT NULL,
-- 	"amount" varchar NOT NULL,
-- 	"icon" varchar,
-- 	"createdBy" varchar NOT NULL,
-- 	"month" integer DEFAULT EXTRACT(MONTH FROM CURRENT_DATE) NOT NULL,
-- 	"year" integer DEFAULT EXTRACT(YEAR FROM CURRENT_DATE) NOT NULL
-- );
-- --> statement-breakpoint
-- CREATE TABLE "expenses" (
-- 	"id" serial PRIMARY KEY,
-- 	"name" varchar NOT NULL,
-- 	"amount" numeric DEFAULT '0' NOT NULL,
-- 	"budgetId" integer,
-- 	"createdAt" timestamp DEFAULT now() NOT NULL
-- );
-- --> statement-breakpoint
-- ALTER TABLE "expenses" ADD CONSTRAINT "expenses_budgetId_budgets_id_fkey" FOREIGN KEY ("budgetId") REFERENCES "budgets"("id");
   


   ALTER TABLE "budgets"
ADD COLUMN IF NOT EXISTS "month" integer
DEFAULT EXTRACT(MONTH FROM CURRENT_DATE);

ALTER TABLE "budgets"
ADD COLUMN IF NOT EXISTS "year" integer
DEFAULT EXTRACT(YEAR FROM CURRENT_DATE);

UPDATE "budgets"
SET
    "month" = EXTRACT(MONTH FROM CURRENT_DATE)::integer,
    "year" = EXTRACT(YEAR FROM CURRENT_DATE)::integer
WHERE "month" IS NULL OR "year" IS NULL;

ALTER TABLE "budgets"
ALTER COLUMN "month" SET NOT NULL;

ALTER TABLE "budgets"
ALTER COLUMN "year" SET NOT NULL;