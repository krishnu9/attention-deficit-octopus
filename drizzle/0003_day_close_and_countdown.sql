ALTER TABLE "daily_plans" ADD COLUMN "what_helped" text;--> statement-breakpoint
ALTER TABLE "daily_plans" ADD COLUMN "closed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "sprints" ADD COLUMN "planned_min" integer;