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
export type TeamMember = typeof teamMembers.$inferSelect;
export type CommunityMessage = typeof communityMessages.$inferSelect;
