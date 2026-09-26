import { jsonb, pgTable, serial, text, timestamp, integer, boolean, uniqueIndex } from "drizzle-orm/pg-core";

export const griffoRecords = pgTable("griffo_records", {
  id: serial("id").primaryKey(),
  resource: text("resource").notNull(),
  data: jsonb("data").$type<Record<string, unknown>>().notNull(),
  demo: boolean("demo").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const griffoAudit = pgTable("griffo_audit", {
  id: serial("id").primaryKey(),
  action: text("action").notNull(),
  resource: text("resource").notNull(),
  recordId: integer("record_id").notNull(),
  actor: text("actor").notNull(),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
});

export const griffoUsers = pgTable("griffo_users", {
  id: serial("id").primaryKey(),
  clerkId: text("clerk_id").notNull(),
  role: text("role").notNull().default("atendimento"),
}, (table) => [uniqueIndex("griffo_users_clerk_id_unique").on(table.clerkId)]);