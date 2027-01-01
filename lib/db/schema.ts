import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const leads = sqliteTable("leads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  business: text("business").notNull().default(""),
  phone: text("phone").notNull().default(""),
  email: text("email").notNull().default(""),
  /** LeadService value from lib/domain.ts */
  service: text("service").notNull(),
  message: text("message").notNull().default(""),
  /** LeadStage value from lib/domain.ts */
  stage: text("stage").notNull().default("lead"),
  /** MapsPackage value from lib/domain.ts */
  package: text("package").notNull().default("full"),
  depositPaid: integer("deposit_paid", { mode: "boolean" })
    .notNull()
    .default(false),
  /** Owner approval gate: no order advances past "lead" until approved. */
  approved: integer("approved", { mode: "boolean" }).notNull().default(false),
  estimateCents: integer("estimate_cents").notNull().default(0),
  /** Pickup ZIP for junk/moving bookings ("" for Maps intake). */
  zip: text("zip").notNull().default(""),
  /** True when the ZIP is outside the core South Atlanta service area. */
  outOfArea: integer("out_of_area", { mode: "boolean" })
    .notNull()
    .default(false),
  /** When the customer checked the terms/waiver agreement (epoch ms, 0 = none). */
  termsAgreedAt: integer("terms_agreed_at").notNull().default(0),
  /** TERMS_VERSION (lib/legal.ts) the customer agreed to ("" = none). */
  termsVersion: text("terms_version").notNull().default(""),
  /** Final all-in quote in cents (0 = not quoted yet). Junk/moving. */
  quoteAmountCents: integer("quote_amount_cents").notNull().default(0),
  /** When the owner sent the quote (epoch ms, 0 = not sent). */
  quoteSentAt: integer("quote_sent_at").notNull().default(0),
  /** When the customer accepted the quote on /quote/[ref] (0 = not yet). */
  quoteAcceptedAt: integer("quote_accepted_at").notNull().default(0),
  /** Deposit owed against the quote, credited to the total. */
  depositAmountCents: integer("deposit_amount_cents").notNull().default(5000),
  /** When the deposit was confirmed paid (epoch ms, 0 = unpaid). */
  depositPaidAt: integer("deposit_paid_at").notNull().default(0),
  /** How the deposit was paid: "stripe" | "manual" | "" (unpaid). */
  paymentProvider: text("payment_provider").notNull().default(""),
  /** Stripe Checkout Session id tied to this booking ("" = none). */
  paymentSessionId: text("payment_session_id").notNull().default(""),
  /** Stripe PaymentIntent id from the confirmed session ("" = none). */
  paymentIntentId: text("payment_intent_id").notNull().default(""),
  /** Manual method note: Cash / Cash App / Venmo / Shopify / other. */
  paymentMethodNote: text("payment_method_note").notNull().default(""),
  /** Owner-visible payment problem (amount mismatch, duplicate, failed). */
  paymentFlag: text("payment_flag").notNull().default(""),
  /** BookingStatus value from lib/domain.ts (junk/moving lifecycle). */
  bookingStatus: text("booking_status").notNull().default("REQUESTED"),
  // 20-point order capture (migration 0006). Customer-supplied:
  pickupAddress: text("pickup_address").notNull().default(""),
  scheduledDate: text("scheduled_date").notNull().default(""),
  timeWindow: text("time_window").notNull().default(""),
  items: text("items").notNull().default(""),
  heavyItems: text("heavy_items").notNull().default(""),
  loadSize: text("load_size").notNull().default(""),
  stairsAccess: text("stairs_access").notNull().default(""),
  parkingGate: text("parking_gate").notNull().default(""),
  referralSource: text("referral_source").notNull().default(""),
  bestContact: text("best_contact").notNull().default(""),
  onSitePerson: text("on_site_person").notNull().default(""),
  onSitePhone: text("on_site_phone").notNull().default(""),
  hazardousItems: text("hazardous_items").notNull().default(""),
  donateVsTrash: text("donate_vs_trash").notNull().default(""),
  pets: text("pets").notNull().default(""),
  backupDate: text("backup_date").notNull().default(""),
  // Owner/dashboard-supplied:
  disposalSite: text("disposal_site").notNull().default(""),
  disposalFeeCents: integer("disposal_fee_cents").notNull().default(0),
  truckHelper: text("truck_helper").notNull().default(""),
  beforePhotosNote: text("before_photos_note").notNull().default(""),
  afterPhotosNote: text("after_photos_note").notNull().default(""),
  reviewAskSentAt: integer("review_ask_sent_at").notNull().default(0),
  invoiceSentAt: integer("invoice_sent_at").notNull().default(0),
  actualCollectedCents: integer("actual_collected_cents").notNull().default(0),
  profitSplitNote: text("profit_split_note").notNull().default(""),
  helperPaidCents: integer("helper_paid_cents").notNull().default(0),
  helperHours: text("helper_hours").notNull().default(""),
  followUpDate: text("follow_up_date").notNull().default(""),
  /** Declined/archived (epoch ms, 0 = active). History is kept. */
  archivedAt: integer("archived_at").notNull().default(0),
  archiveReason: text("archive_reason").notNull().default(""),
  createdAt: integer("created_at").notNull(),
});

/**
 * Customer photos attached to a booking lead, stored base64 in the DB
 * (no object store configured yet). Never served publicly — only via
 * the dashboard-authenticated /api/photos/[id] route. Migrate to
 * Vercel Blob/S3 later by swapping dataBase64 for a storage key.
 */
export const leadPhotos = sqliteTable("lead_photos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  leadId: integer("lead_id").notNull(),
  /** "customer" | "before" | "after" (owner job photos). */
  kind: text("kind").notNull().default("customer"),
  filename: text("filename").notNull().default(""),
  contentType: text("content_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  dataBase64: text("data_base64").notNull(),
  createdAt: integer("created_at").notNull(),
});

/** Team members invited by the owner: dashboard access, no settings access. */
export const teamMembers = sqliteTable("team_members", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  createdAt: integer("created_at").notNull(),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

/** Community chat: members-only board. Author name is snapshotted at post
 * time so the board renders without a join. */
export const communityMessages = sqliteTable("community_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  authorName: text("author_name").notNull(),
  body: text("body").notNull(),
  createdAt: integer("created_at").notNull(),
});

export type User = typeof users.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type NewLead = typeof leads.$inferInsert;
export type LeadPhoto = typeof leadPhotos.$inferSelect;
export type TeamMember = typeof teamMembers.$inferSelect;
export type CommunityMessage = typeof communityMessages.$inferSelect;
