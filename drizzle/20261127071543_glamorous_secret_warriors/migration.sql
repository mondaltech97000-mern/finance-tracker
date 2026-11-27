CREATE TABLE "user_settings" (
	"id" serial PRIMARY KEY,
	"createdBy" varchar NOT NULL,
	"currency" varchar DEFAULT 'INR' NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "user_settings_created_by_unique" ON "user_settings" ("createdBy");