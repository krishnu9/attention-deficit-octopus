ALTER TABLE "user" ADD COLUMN "access" text DEFAULT 'pending' NOT NULL;--> statement-breakpoint
-- Everyone who has an account today keeps using it. Only new accounts wait.
UPDATE "user" SET "access" = 'approved';
