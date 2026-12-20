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
