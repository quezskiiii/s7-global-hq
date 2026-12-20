ALTER TABLE `leads` ADD `quote_amount_cents` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `leads` ADD `quote_sent_at` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `leads` ADD `quote_accepted_at` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `leads` ADD `deposit_amount_cents` integer DEFAULT 5000 NOT NULL;--> statement-breakpoint
ALTER TABLE `leads` ADD `deposit_paid_at` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `leads` ADD `payment_provider` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `leads` ADD `payment_session_id` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `leads` ADD `payment_intent_id` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `leads` ADD `payment_method_note` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `leads` ADD `payment_flag` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `leads` ADD `booking_status` text DEFAULT 'REQUESTED' NOT NULL;