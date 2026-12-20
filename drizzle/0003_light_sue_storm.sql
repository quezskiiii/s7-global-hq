CREATE TABLE `lead_photos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`lead_id` integer NOT NULL,
	`filename` text DEFAULT '' NOT NULL,
	`content_type` text NOT NULL,
	`size_bytes` integer NOT NULL,
	`data_base64` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `leads` ADD `zip` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `leads` ADD `out_of_area` integer DEFAULT false NOT NULL;