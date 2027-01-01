ALTER TABLE `leads` ADD `archived_at` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `leads` ADD `archive_reason` text DEFAULT '' NOT NULL;