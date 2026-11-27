CREATE TABLE "incomes" (
	"id" serial PRIMARY KEY,
	"source" varchar NOT NULL,
	"amount" numeric DEFAULT '0' NOT NULL,
	"receivedAt" timestamp DEFAULT now() NOT NULL,
	"createdBy" varchar NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "savings_goals" (
	"id" serial PRIMARY KEY,
	"name" varchar NOT NULL,
	"targetAmount" numeric DEFAULT '0' NOT NULL,
	"savedAmount" numeric DEFAULT '0' NOT NULL,
	"createdBy" varchar NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
