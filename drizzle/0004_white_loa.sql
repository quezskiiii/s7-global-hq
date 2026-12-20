ALTER TABLE `leads` ADD `terms_agreed_at` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `leads` ADD `terms_version` text DEFAULT '' NOT NULL;