-- Edited after generation: existing rows get their key from the label before
-- NOT NULL applies, with the rule of tagKey in src/db/trade-tag-definitions.ts.
ALTER TABLE "confluence_tags" ADD COLUMN "key" text;--> statement-breakpoint
ALTER TABLE "mistake_tags" ADD COLUMN "key" text;--> statement-breakpoint
UPDATE "confluence_tags" SET "key" = btrim(regexp_replace(lower("label"), '[^a-z0-9]+', '_', 'g'), '_');--> statement-breakpoint
UPDATE "mistake_tags" SET "key" = btrim(regexp_replace(lower("label"), '[^a-z0-9]+', '_', 'g'), '_');--> statement-breakpoint
ALTER TABLE "confluence_tags" ALTER COLUMN "key" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "mistake_tags" ALTER COLUMN "key" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "confluence_tags" ADD CONSTRAINT "confluence_tags_key_unique" UNIQUE("key");--> statement-breakpoint
ALTER TABLE "mistake_tags" ADD CONSTRAINT "mistake_tags_key_unique" UNIQUE("key");
